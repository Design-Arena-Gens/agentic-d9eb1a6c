import { NextRequest } from 'next/server'
import nodemailer from 'nodemailer'

export const runtime = 'nodejs'

export async function POST(req: NextRequest) {
  const encoder = new TextEncoder()

  const stream = new ReadableStream({
    async start(controller) {
      try {
        const { email, password, recipients, subject, body, delay } = await req.json()

        const sendUpdate = (data: any) => {
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify(data)}\n\n`)
          )
        }

        // Create transporter using Gmail
        const transporter = nodemailer.createTransport({
          host: 'smtp.gmail.com',
          port: 587,
          secure: false,
          auth: {
            user: email,
            pass: password
          }
        })

        // Verify connection
        sendUpdate({ status: 'Verifying email credentials...' })
        await transporter.verify()
        sendUpdate({ status: 'Credentials verified! Starting campaign...' })

        const total = recipients.length
        let sent = 0

        for (const recipient of recipients) {
          try {
            sendUpdate({
              status: `Sending to ${recipient}...`,
              progress: { sent, total }
            })

            await transporter.sendMail({
              from: email,
              to: recipient,
              subject: subject,
              text: body,
              html: body.replace(/\n/g, '<br>')
            })

            sent++
            sendUpdate({
              status: `✓ Sent to ${recipient}`,
              progress: { sent, total }
            })

            // Delay between emails
            if (sent < total) {
              const delayMs = parseInt(delay) * 1000
              sendUpdate({ status: `Waiting ${delay} seconds before next email...` })
              await new Promise(resolve => setTimeout(resolve, delayMs))
            }

          } catch (error) {
            sendUpdate({
              status: `✗ Failed to send to ${recipient}: ${(error as Error).message}`,
              progress: { sent, total }
            })
          }
        }

        sendUpdate({
          status: `Campaign complete! Sent ${sent} of ${total} emails.`,
          progress: { sent, total }
        })

        controller.close()

      } catch (error) {
        const errorMsg = `Error: ${(error as Error).message}`
        controller.enqueue(
          encoder.encode(`data: ${JSON.stringify({ status: errorMsg })}\n\n`)
        )
        controller.close()
      }
    }
  })

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
    },
  })
}
