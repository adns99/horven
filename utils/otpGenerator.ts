import * as OTPAuth from 'otpauth'

export const generateMFACode = async (secret: string) => {
  const totp = new OTPAuth.TOTP({
    secret,
    digits: 6,
    period: 30,
  })

  return totp.generate()
}
