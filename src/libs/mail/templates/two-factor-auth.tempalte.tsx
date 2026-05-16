import { Body, Heading, Link, Tailwind, Text } from "@react-email/components"
import { Html } from "@react-email/html"
import * as React from 'react'

interface TwoFactorTemplateProps{
    token: string
}


export function TwoFactorAuthTemplate({ token }: TwoFactorTemplateProps){
    return (
        <Tailwind>
            <Html>
                <Body className="text-black">
                    <Heading>Two Factor  Authentication</Heading>
                    <Text>
                       Your code of two factor authentication: <strong>{token}</strong>
                    </Text>
                    <Text>
                      Please enter this code in the application to complete the authentication process.
                    </Text>
                    <Text>
                         If you haven't requested the code, just ignore it.
                    </Text>
                </Body>
            </Html>
        </Tailwind>
    )
}