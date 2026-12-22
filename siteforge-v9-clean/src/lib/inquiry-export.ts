export type InquiryRow={id:string;project_id:string;sender_name:string;sender_email:string;message:string;status:string;created_at:string};
function cell(input:string){
 const text=/^[\s\uFEFF\u0000-\u001F]*[=+\-@]/u.test(input)||/^[\t\r\n]/.test(input)?"'"+input:input;
 return '"'+text.replace(/"/g,'""')+'"';
}
export function inquiryCSV(rows:InquiryRow[]){
 return ["Date,Name,Email,Message,Status,Project ID",...rows.map(r=>[r.created_at,r.sender_name,r.sender_email,r.message,r.status,r.project_id].map(cell).join(","))].join("\r\n");
}
