import type { Dictionary } from "./fr";

const en: Dictionary = {
  meta: {
    title: "Level UP 2BAC",
    description:
      "Courses, interactive videos and progress tracking to succeed in the second year of the baccalaureate.",
  },
  nav: {
    home: "Home",
    login: "Sign in",
    signup: "Create account",
    dashboard: "My space",
    admin: "Admin",
    logout: "Sign out",
    language: "Language",
  },
  home: {
    eyebrow: "2nd year Bac · Morocco",
    title: "Level up, one lesson at a time.",
    lead: "Clear courses, videos that ask you questions at the right moment, and a dashboard that shows exactly where you stand.",
    ctaPrimary: "Start for free",
    ctaSecondary: "I already have an account",
    featuresTitle: "Built for Bac preparation",
    features: [
      {
        title: "Interactive videos",
        body: "The video pauses, a question appears: you answer, then keep going. Every answer is saved.",
      },
      {
        title: "Subjects, units, lessons",
        body: "Everything follows the order of the curriculum, with downloadable materials and exercises.",
      },
      {
        title: "Your progress, clearly",
        body: "Lessons completed, time watched, quiz scores: you know where you are and what is left.",
      },
    ],
    teacherTitle: "Your teacher",
    teacherBody:
      "Teacher Soufiane guides 2BAC students with structured lessons and practical exam methods.",
  },
  auth: {
    loginTitle: "Welcome back!",
    loginLead: "Sign in to get back to your courses.",
    signupTitle: "Create your account",
    signupLead: "It only takes a few seconds.",
    fullName: "Full name",
    email: "Email address",
    password: "Password",
    passwordHint: "At least 8 characters.",
    newPassword: "New password",
    submitLogin: "Sign in",
    submitSignup: "Create my account",
    submitForgot: "Send the link",
    submitReset: "Save password",
    noAccount: "No account yet?",
    haveAccount: "Already registered?",
    forgot: "Forgot your password?",
    forgotTitle: "Forgot password",
    forgotLead: "Enter your email and we will send you a link to choose a new one.",
    forgotSent: "If an account exists for this address, an email has just been sent.",
    resetTitle: "Choose a new password",
    resetDone: "Password updated.",
    checkEmail:
      "Account created! Open the confirmation email we just sent, then sign in.",
    backToLogin: "Back to sign in",
    pending: "One moment…",
    errors: {
      invalidCredentials: "Incorrect email or password.",
      emailNotConfirmed: "Please confirm your email address first (check your inbox).",
      userExists: "An account already exists with this email.",
      weakPassword: "The password must be at least 8 characters.",
      missingFields: "Please fill in every field.",
      invalidEmail: "Invalid email address.",
      rateLimited: "Too many attempts. Try again in a few minutes.",
      notConfigured: "Sign-in is not configured on this site yet (Supabase missing).",
      generic: "Something went wrong. Please try again.",
    },
  },
  dashboard: {
    hello: "Hello",
    lead: "Here is your learning space.",
    coursesTitle: "My courses",
    coursesEmpty: "Your courses will appear here as soon as they are published.",
    progressTitle: "My progress",
    progressEmpty: "Your progress will show here after your first lesson.",
    profileTitle: "My profile",
    role: { student: "Student", admin: "Administrator" },
  },
  admin: {
    title: "Administration",
    lead: "Manage student accounts. Course management comes in the next step.",
    studentsTitle: "Accounts",
    total: "accounts in total",
    name: "Name",
    email: "Email",
    role: "Role",
    joined: "Joined",
    noName: "No name",
    empty: "No accounts yet.",
  },
  footer: {
    rights: "All rights reserved.",
  },
};

export default en;
