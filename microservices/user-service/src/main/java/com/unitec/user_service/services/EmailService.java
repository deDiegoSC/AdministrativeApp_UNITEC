package com.unitec.user_service.services;

import jakarta.mail.internet.InternetAddress;
import jakarta.mail.internet.MimeMessage;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    private static final Logger logger = LoggerFactory.getLogger(EmailService.class);

    @Autowired
    private JavaMailSender mailSender;

    @Value("${app.frontend.url:http://localhost:5173}")
    private String frontendUrl;

    @Value("${app.mail.from:${spring.mail.username}}")
    private String fromEmail;

    @Value("${app.mail.sender-name:UNITEC Topografía}")
    private String senderName;

    @Async
    public void sendVerificationEmail(String toEmail, String userName, String token) {
        String verificationUrl = frontendUrl + "/verify-email?token=" + token;

        // Log útil en desarrollo por si aún no se configuran credenciales SMTP reales
        logger.info("=================================================================");
        logger.info("Preparando envío de correo de verificación a: {}", toEmail);
        logger.info("Enlace de verificación: {}", verificationUrl);
        logger.info("=================================================================");

        try {
            MimeMessage mimeMessage = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(mimeMessage, true, "UTF-8");

            helper.setFrom(new InternetAddress(fromEmail, senderName, "UTF-8"));
            helper.setTo(toEmail);
            helper.setSubject("UNITEC Topografía - Verifica tu correo electrónico");
            helper.setText(buildVerificationEmailHtml(userName, verificationUrl), true);

            mailSender.send(mimeMessage);
            logger.info("Email de verificación enviado exitosamente a: {}", toEmail);

        } catch (Exception e) {
            logger.error("Error al enviar email de verificación a {}: {}", toEmail, e.getMessage());
        }
    }

    private String buildVerificationEmailHtml(String userName, String verificationUrl) {
        return """
            <!DOCTYPE html>
            <html lang="es">
            <head>
                <meta charset="UTF-8">
            </head>
            <body style="margin:0; padding:0; background-color:#f4f4f7; font-family: Arial, sans-serif;">
                <table width="100%%" cellpadding="0" cellspacing="0" style="background-color:#f4f4f7; padding: 30px 0;">
                    <tr>
                        <td align="center">
                            <table width="600" cellpadding="0" cellspacing="0" style="background-color:#212529; color:#ffffff; border-radius:8px; overflow:hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.15);">
                                <tr>
                                    <td style="background-color:#f59e0b; padding: 20px; text-align:center;">
                                        <h1 style="margin:0; color:#212529; font-size:24px; letter-spacing:1px;">UNITEC TOPOGRAFÍA</h1>
                                    </td>
                                </tr>
                                <tr>
                                    <td style="padding: 35px 30px;">
                                        <h2 style="margin-top:0; color:#ffffff;">¡Hola, %s!</h2>
                                        <p style="color:#d1d5db; font-size:15px; line-height:1.6;">
                                            Gracias por registrarte en el sistema de <strong>UNITEC Topografía</strong>. Para activar tu cuenta y poder gestionar tus citas y pedidos, confirma tu correo electrónico haciendo clic en el siguiente botón:
                                        </p>
                                        <div style="text-align:center; margin: 32px 0;">
                                            <a href="%s" style="background-color:#f59e0b; color:#212529; text-decoration:none; padding: 14px 28px; font-weight:bold; border-radius:4px; display:inline-block; font-size:16px;">
                                                VERIFICAR MI CORREO
                                            </a>
                                        </div>
                                        <p style="color:#9ca3af; font-size:13px; line-height:1.5;">
                                            Si el botón no funciona, copia y pega este enlace en tu navegador:<br>
                                            <a href="%s" style="color:#f59e0b; word-break:break-all;">%s</a>
                                        </p>
                                        <hr style="border:none; border-top:1px solid #374151; margin: 25px 0;">
                                        <p style="color:#9ca3af; font-size:12px; margin:0;">
                                            Este enlace expirará en 24 horas. Si tú no creaste esta cuenta, puedes ignorar este mensaje de forma segura.
                                        </p>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>
                </table>
            </body>
            </html>
            """.formatted(userName, verificationUrl, verificationUrl, verificationUrl);
    }
}
