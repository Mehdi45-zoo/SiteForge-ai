// Local guard against obvious passwords. Not a leaked-password database and not
// a substitute for the identity provider's server-side password policy.
const obvious=new Set(["password","password123","password1234","password12345","password123456",
 "123456789012","1234567890123","1234567890123456","qwertyuiopasdf","qwerty123456","letmein123456",
 "admin12345678","welcome123456","iloveyou1234","siteforge1234","changeme123456"]);
export function passwordProblem(password:string,email=""):string|null{
 const chars=Array.from(password).length,bytes=new TextEncoder().encode(password).length;
 if(chars<12||bytes>72)return "Choose at least 12 characters, up to 72 UTF-8 bytes.";
 const lower=password.toLowerCase().replace(/\s+/g,"");
 const local=email.trim().toLowerCase().split("@")[0];
 if(obvious.has(lower)||/^(.)\1+$/.test(lower)||(/^\d+$/.test(lower)&&("012345678901234567890123456789012345678901234567890123456789012345678901234567890".includes(lower)||"98765432109876543210987654321098765432109876543210987654321098765432109876543210".includes(lower)))||(local.length>=4&&lower===local.replace(/\s+/g,"")))return "Choose a less predictable password or use a password manager.";
 return null;
}
export function authFailure(mode:"signup"|"login",code?:string){
 if(code==="over_request_rate_limit"||code==="over_email_send_rate_limit"||code==="rate_limit_reached")return "Too many attempts. Wait a moment and try again.";
 return mode==="login"?"Unable to log in. Check your credentials or use account recovery.":"Unable to finish signup. Try again later or use the login and recovery options.";
}
