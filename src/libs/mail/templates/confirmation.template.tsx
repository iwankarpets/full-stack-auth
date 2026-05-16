import { Body, Heading, Link, Tailwind, Text } from "@react-email/components"
import { Html } from "@react-email/html"
import * as React from 'react'

interface ConfirmationTemplateProps{
    domain: string
    token: string
}


export function ConfirmationTemplate({
    domain,
    token
}: ConfirmationTemplateProps){
    const confirmLink = `${domain}/auth/new-verification?token=${token}`

    return (
        <Tailwind>
            <Html>
                <Body className="text-black">
                    <Heading>Email Confirmation</Heading>
                    <Text>
                        Hello! To confirm your email address, please follow the link
                    </Text>
                    <Text>
                        This link is valid for one hour. If you haven't requested a confirmation, just ignore it.
                    </Text>
                    <Text>
                        Thanks for using oyr service!
                    </Text>
                    <Link href={confirmLink}>Confirm email</Link>
                </Body>
            </Html>
        </Tailwind>
    )
}