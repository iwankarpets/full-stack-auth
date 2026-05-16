import { Body, Heading, Link, Tailwind, Text } from "@react-email/components"
import { Html } from "@react-email/html"
import * as React from 'react'

interface ResetPasswordTemplateProps{
    domain: string
    token: string
}


export function ResetPasswordTemplate({
    domain,
    token
}: ResetPasswordTemplateProps){
    const resetLink = `${domain}/auth/new-password?token=${token}`

    return (
        <Tailwind>
            <Html>
                <Body className="text-black">
                    <Heading>Reset Password</Heading>
                    <Text>
                        Hello! You have requested a password reset. To create new password, please follow the link
                    </Text>
                    <Link href={resetLink}>Confirm reset password</Link>
                    <Text>
                        This link is valid for one hour. If you haven't requested a confirmation, just ignore it.
                    </Text>
                </Body>
            </Html>
        </Tailwind>
    )
}