import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import Stripe from 'https://esm.sh/stripe@14?target=deno'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

// DEMO_MODE (solo en el proyecto de demostración): sin Stripe, los pagos se dan por buenos al instante.
const DEMO = Deno.env.get('DEMO_MODE') === 'true'
const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY') ?? 'sk_test_demo', {
  apiVersion: '2023-10-16',
  httpClient: Stripe.createFetchHttpClient(),
})

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const authHeader = req.headers.get('Authorization')
    if (!authHeader) {
      return new Response(JSON.stringify({ error: 'No autorizado' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_ANON_KEY')!,
      { global: { headers: { Authorization: authHeader } } },
    )

    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return new Response(JSON.stringify({ error: 'No autorizado' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('role, restaurant_name, email, stripe_customer_id, subscription_status')
      .eq('id', user.id)
      .single()

    if (profile?.role !== 'restaurant') {
      return new Response(JSON.stringify({ error: 'Solo los restaurantes pueden suscribirse' }), {
        status: 403,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    )

    // Crear o reutilizar cliente Stripe
    let customerId = profile.stripe_customer_id
    if (!customerId) {
      const customer = DEMO ? { id: 'cus_demo_' + user.id } : await stripe.customers.create({
        email: user.email,
        name: profile.restaurant_name || user.email || undefined,
        metadata: { supabase_user_id: user.id },
      })
      customerId = customer.id
      await supabaseAdmin
        .from('profiles')
        .update({ stripe_customer_id: customerId })
        .eq('id', user.id)
    }

    const origin = req.headers.get('origin') || 'https://www.table4singles.online'

    // Sin cupones ni periodos gratis: los restaurantes pagan 10 €/mes desde el principio.
    const discounts: { coupon: string }[] = []

    const sessionParams: Stripe.Checkout.SessionCreateParams = {
      customer: customerId,
      mode: 'subscription',
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'eur',
            product_data: {
              name: 'Table4Singles — Plan Restaurante',
              description: 'Acceso completo a la plataforma: gestión de mesas, reservas y comensales',
            },
            unit_amount: 1000, // 10€ en céntimos
            recurring: { interval: 'month' },
          },
          quantity: 1,
        },
      ],
      ...(discounts.length > 0 && { discounts }),
      success_url: `${origin}?payment=subscription-success`,
      cancel_url: `${origin}?payment=subscription-cancelled`,
      metadata: {
        type: 'restaurant_subscription',
        user_id: user.id,
      },
    }

    if (DEMO) {
      // Demostración: la suscripción queda activa al instante
      await supabaseAdmin.from('profiles').update({ subscription_status: 'active', subscription_id: 'sub_demo_' + user.id }).eq('id', user.id)
      return new Response(JSON.stringify({ url: `${origin}?payment=subscription-success` }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }
    const session = await stripe.checkout.sessions.create(sessionParams)

    return new Response(JSON.stringify({ url: session.url }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (err: any) {
    console.error('create-subscription-checkout error:', err)
    return new Response(JSON.stringify({ error: err.message ?? 'Error interno' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})
