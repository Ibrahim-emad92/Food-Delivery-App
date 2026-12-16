import * as Mailjet from "node-mailjet";
import type { IEmailProvider } from "./email.interface.js";

export interface MailjetConfig {
    apiKey: string;
    secretKey: string;
    fromEmail: string;
    fromName: string;
}

export class MailjetEmailProvider implements IEmailProvider {
    private client: InstanceType<typeof Mailjet.Client>;
    private fromEmail: string;
    private fromName: string;

    constructor(config: MailjetConfig) {
        this.client = new Mailjet.Client({
            apiKey: config.apiKey,
            apiSecret: config.secretKey,
        });
        this.fromEmail = config.fromEmail;
        this.fromName = config.fromName;
    }

    async send(to: string, subject: string, html: string): Promise<void> {
        await this.client
            .post("send", { version: "v3.1" })
            .request({
                Messages: [
                    {
                        From: {
                            Email: this.fromEmail,
                            Name: this.fromName,
                        },
                        To: [
                            {
                                Email: to,
                            },
                        ],
                        Subject: subject,
                        HTMLPart: html,
                    },
                ],
            });
    }
}