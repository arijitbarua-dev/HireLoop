import { NextResponse } from 'next/server'
import { headers } from 'next/headers'

import { stripe } from '@/lib/stripe'
import { getSession } from '@/lib/core/server'
import { getPaymentStatus } from '@/lib/actions/payments'

export async function POST(request: Request) {
    const userSession = await getSession()
    const isJsonRequest = request.headers.get('accept')?.includes('application/json')

    if (!userSession?.user) {
        if (isJsonRequest) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }
        const headersList = await headers()
        const origin = headersList.get('origin') || ''
        return NextResponse.redirect(`${origin}/signin`, 303)
    }

    try {
        const headersList = await headers()
        const origin = headersList.get('origin')

        let planName: string | undefined
        let amount: number | undefined

        if (request.headers.get('content-type')?.includes('application/json')) {
            const body = await request.json().catch(() => null)
            planName = body?.planName
            amount = Number(body?.amount)
        }

        const selectedPlan = planName || 'Pro'

        // Prevent premium user from buying the same active plan before expiry
        const currentStatus = await getPaymentStatus(
            userSession.user.id,
            userSession.user.email
        )
        if (
            currentStatus.isPremium &&
            currentStatus.plan.toLowerCase() === selectedPlan.toLowerCase() &&
            currentStatus.planExpiresAt &&
            new Date(currentStatus.planExpiresAt) > new Date()
        ) {
            const expiryLabel = new Date(
                currentStatus.planExpiresAt
            ).toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
            })
            return NextResponse.json(
                {
                    error: `You already have an active ${currentStatus.plan} plan until ${expiryLabel}.`,
                },
                { status: 409 }
            )
        }

        const lineItems =
            planName && amount && Number.isFinite(amount) && amount > 0
                ? [
                      {
                          price_data: {
                              currency: 'usd',
                              product_data: {
                                  name: `HireLoop ${planName} Plan`,
                              },
                              unit_amount: Math.round(amount * 100),
                          },
                          quantity: 1,
                      },
                  ]
                : [
                      {
                          // Provide the exact Price ID (for example, price_1234) of the product you want to sell
                          price: 'price_1UgnGLPp1vu9SI69H6L5LsHf',
                          quantity: 1,
                      },
                  ]

        // Create Checkout Sessions from body params.
        const session = await stripe.checkout.sessions.create({
            line_items: lineItems,
            mode: 'payment',
            customer_email: userSession.user.email,
            metadata: {
                userId: userSession.user.id,
                planName: selectedPlan,
            },
            success_url: `${origin}/success?session_id={CHECKOUT_SESSION_ID}`,
            cancel_url: `${origin}/pricing?canceled=true`,
            // Provide a name (for example, hosted_web_0001) to label this Checkout integration and measure its conversion independently
            integration_identifier: 'hireloop-_web_001',
        });

        if (isJsonRequest) {
            return NextResponse.json({ url: session.url })
        }

        return NextResponse.redirect(session.url as string, 303)
    } catch (err) {
        const error = err instanceof Error ? err : new Error(String(err))
        return NextResponse.json(
            { error: error.message },
            { status: 500 }
        )
    }
}