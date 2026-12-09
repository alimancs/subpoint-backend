export type SignUpPayload = {
 fullName: string;
 email: string;
 phone: string;
 password: string;
 acceptedTerms: boolean;
 marketingOptIn: boolean;
 referralCode?:string;
}

export type VerificationsPurpose = "SIGN_UP"
  | "LOGIN"
  | "RESET_PASSWORD"
  | "CHANGE_EMAIL"
  | "DELETE_ACCOUNT"