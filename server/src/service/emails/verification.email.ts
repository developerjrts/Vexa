import emailjs from "@emailjs/nodejs";

const sendVerificationCode = async (email: string, name: string, otp: string) => {
    try {
        const serviceId = process.env.EMAILJS_SERVICE_ID;
        const templateId = process.env.OTP_TEMPLATE_ID;
        const privateKey = process.env.EMAILJS_PRIVATE_KEY;
        const publicKey = process.env.EMAILJS_PUBLIC_KEY;

        if (!serviceId || !templateId || !privateKey || !publicKey) {
            throw new Error("Missing EmailJS environment variables");
        }

        const response = await emailjs.send(
            serviceId,
            templateId,
            {
                name,
                email,
                otp,
            },
            {
                privateKey,
                publicKey,
            }
        );

        console.log("Email sent", response.status);
        return true ;
    } catch (error) {
        console.log(error);
        return false
    }
};

export default sendVerificationCode