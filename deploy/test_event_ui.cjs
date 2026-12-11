const fs=require('fs'),vm=require('vm'),assert=require('assert'),path=require('path');
const context={document:{addEventListener(){}},esc:s=>String(s??''),setTimeout(){}};vm.createContext(context);
vm.runInContext(fs.readFileSync(path.join(__dirname,'../web/assets/console.js'),'utf8')+`
const prior={key:'original_id',label:'旧学号字段',type:'text',required:true};
DATA={activities:[{id:'test',title:'课堂',date:'2026-11-06',registration:{enabled:false,fields:[prior]},tags:[]}]};
buildModal=options=>{globalThis.modal=options};
setupActivityEditor=fields=>{globalThis.signupRows=fields};
editActivity(null);
globalThis.newSignupRows=signupRows;
globalThis.newSignupEnabled=modal.fields.find(f=>f.key==='signupEnabled').value;
editActivity('test');
globalThis.editSignupEnabled=modal.fields.find(f=>f.key==='signupEnabled').value;`,context);
assert.deepStrictEqual(Array.from(context.newSignupRows, f => [f.label,f.key,f.required]), [
  ['姓名','name',true], ['学号','student',true]
]);
assert.equal(context.newSignupEnabled,true);
assert.equal(context.editSignupEnabled,false);
assert.equal(context.signupRows[0].key,'original_id');
const app={document:{addEventListener(){}},URLSearchParams};vm.createContext(app);
vm.runInContext(fs.readFileSync(path.join(__dirname,'../web/assets/app.js'),'utf8'),app);
vm.runInContext(`globalThis.pdf=renderPromotionalMedia('assets/posters/test.pdf',true);globalThis.doc=renderPromotionalMedia('assets/posters/test.docx',false);globalThis.bad=renderPromotionalMedia('javascript:alert(1)',true);`,app);
assert(app.pdf.includes('<iframe'));assert(app.doc.includes('宣传文档'));assert.equal(app.bad,'');
console.log('PASS: teaching signup defaults, existing signup settings and PDF/document presentation');
