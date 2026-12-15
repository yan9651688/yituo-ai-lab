import {strToU8,zipSync} from './vendor/pack.mjs'
import {labels} from './ledger-core.mjs'
const xml='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
const ns='http://schemas.openxmlformats.org/spreadsheetml/2006/main'
const rel='http://schemas.openxmlformats.org/officeDocument/2006/relationships'
const pRel='http://schemas.openxmlformats.org/package/2006/relationships'
const type='application/vnd.openxmlformats-officedocument.spreadsheetml.'
const esc=s=>String(s).replace(/[<>&"]/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;'}[c]))
function text(pos,s,style=0){
 const raw=String(s).replace(/_(?=x[0-9a-f]{4}_)/ig,'_x005F_')
 return '<c r="'+pos+'" t="inlineStr" s="'+style+'"><is><t xml:space="preserve">'+esc(raw)+'</t></is></c>'
}
const num=(pos,n,s=0)=>'<c r="'+pos+'" s="'+s+'"><v>'+n+'</v></c>'
function calc(pos,f,v,style=0){
 const t=typeof v==='number'?'n':'str'
 return '<c r="'+pos+'" t="'+t+'" s="'+style+'"><f>'+esc(f)+'</f><v>'+esc(v)+'</v></c>'
}
const row=(r,s,h=23)=>'<row r="'+r+'" ht="'+h+'" customHeight="1">'+s+'</row>'
const cols='ABCDEFGH'
const header=arr=>row(1,arr.map((s,i)=>text(cols[i]+'1',s,1)).join(''),30)
const font=(color,b=false)=>'<font>'+(b?'<b/>':'')+'<sz val="11"/><color rgb="FF'+color+'"/><name val="Arial"/></font>'
const fill=color=>'<fill><patternFill patternType="solid"><fgColor rgb="FF'+color+'"/><bgColor indexed="64"/></patternFill></fill>'
const xf=(f=0,p=0,id=0,align='left')=>'<xf numFmtId="'+id+'" fontId="'+f+'" fillId="'+p+'" borderId="0" xfId="0" applyNumberFormat="1" applyAlignment="1" applyFont="1" applyFill="1"><alignment horizontal="'+align+'" vertical="center" indent="1"/></xf>'
const styles='<styleSheet xmlns="'+ns+'"><fonts count="5">'+font('1B3029')+font('FFFFFF',true)+font('077454',true)+font('784415',true)+font('2154A2')+'</fonts>'+
 '<fills count="6"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>'+fill('184137')+fill('EBF3EE')+fill('FCEBD8')+fill('DDF4E9')+'</fills>'+
 '<borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>'+
 '<cellXfs count="9">'+xf()+xf(1,2)+xf(0,3,49)+xf(0,0,3,'right')+xf(4,0,3,'right')+xf(2,5)+xf(3,4)+xf(0,3)+xf(0,0,49)+'</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>'
function sheet(widths,rows,filter=false){
 const end=cols[widths.length-1]+rows.length
 return '<worksheet xmlns="'+ns+'"><sheetPr><pageSetUpPr fitToPage="1"/></sheetPr><dimension ref="A1:'+end+'"/><sheetViews><sheetView showGridLines="0" workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>'+
 '<sheetFormatPr defaultRowHeight="23"/><cols>'+widths.map((n,i)=>'<col min="'+(i+1)+'" max="'+(i+1)+'" width="'+n+'" customWidth="1"/>').join('')+'</cols><sheetData>'+rows.join('')+'</sheetData>'+
 (filter?'<autoFilter ref="A1:'+end+'"/>':'')+'<pageMargins left="0.35" right="0.35" top="0.5" bottom="0.5" header="0.2" footer="0.2"/><pageSetup paperSize="9" orientation="landscape" fitToWidth="1" fitToHeight="0"/></worksheet>'
}
export function makeBook(result){
 if(!result.rows.length)throw new Error('No data')
 const overview=[header(['单号','发货行数','回传行数','发货件数','回传件数','核对结果'])],detail=[header(['单号','发货件数','回传件数','原表行号','来源','行检查'])]
 for(const item of result.rows){
  const start=detail.length+1,i=overview.length+1
  for(const [side,group] of item.parts.entries())for(const record of group){
   const j=detail.length+1,cell=(side?'C':'B')+j
   const test='IFERROR(IF(AND(ISTEXT(A'+j+'),EXACT(A'+j+',核对结果!A'+i+'),COUNTA(B'+j+':C'+j+')=1,ISNUMBER('+cell+'),'+cell+'>=0,'+cell+'<=9999999999,INT('+cell+')='+cell+'),1,0),0)'
   detail.push(row(j,text('A'+j,record.id,2)+num(cell,record.qty,4)+num('D'+j,record.line,3)+text('E'+j,side?'回传':'发货',7)+calc('F'+j,test,1,3)))
  }
  const range=c=>'原始明细!'+c+start+':'+c+detail.length
  let formula='IF(B'+i+'=0,"仅回传",IF(C'+i+'=0,"仅发货",IF(D'+i+'=E'+i+',"一致","件数不同")))'
  formula='IF(OR(B'+i+'>1,C'+i+'>1),"重复待核",'+formula+')'
  formula='IF(SUM('+range('F')+')<>ROWS('+range('A')+'),"重做核对",'+formula+')'
  const q=(side,c,out)=>calc(out+i,'IF('+c+i+'=0,"",SUM('+range(c)+'))',item.parts[side].length?item.total[side]:'',3)
  overview.push(row(i,text('A'+i,item.id,2)+calc('B'+i,'COUNT('+range('B')+')',item.parts[0].length,3)+calc('C'+i,'COUNT('+range('C')+')',item.parts[1].length,3)+q(0,'B','D')+q(1,'C','E')+calc('F'+i,formula,labels[item.key],7)))
 }
 // Summary formulas use addresses, with no user text embedded in formula expressions.
 const info=[header(['项目','值','说明'])]
 const tip=(a,b,c,formula='')=>{
  const n=info.length+1
  info.push(row(n,text('A'+n,a,7)+(formula?calc('B'+n,formula,b,3):text('B'+n,b))+text('C'+n,c),26))
 }
 for(const [z,label] of labels.entries())tip(label,result.groups[z],['两表各一行，件数相等。','任一表有多行就单列，合计相等也要复核。','两表各一行，件数不同。','只有发货记录。','只有回传记录。'][z],'COUNTIF(核对结果!F2:F'+overview.length+',A'+(info.length+1)+')')
 tip('重做核对',0,'单号或件数异常时，请修正原表并重新导出。','COUNTIF(核对结果!F2:F'+overview.length+',A7)')
 for(const [k,c] of ['B','C'].entries())tip(k?'回传合计':'发货合计',result.rows.reduce((n,r)=>n+r.total[k],0),'包含重复单的全部件数，合计相同不能证明逐单一致。','SUM(原始明细!'+c+'2:'+c+detail.length+')')
 tip('数据来源','导出时的两表','按文本精确匹配。原表行号含表头和空行。')
 tip('调整件数','只改蓝色数字','单号和行序固定。增删、改号或重排请回网页重导。')
 tip('行检查','1 有效，0 异常','发货或回传件数须为非负整数，每行只填一侧。')
 const sheets=[['核对结果',sheet([30,15,15,22,22,20],overview,false)],['原始明细',sheet([30,21,21,16,15,14],detail)],['核对说明',sheet([19,24,70],info)]]
 const entries={}
 const add=(key,data)=>entries[key]=strToU8(xml+data)
 const relationships=arr=>'<Relationships xmlns="'+pRel+'">'+arr.map(([name,target],i)=>'<Relationship Id="rId'+(i+1)+'" Type="'+rel+'/'+name+'" Target="'+target+'"/>').join('')+'</Relationships>'
 add('[Content_Types].xml','<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>'+[['workbook','sheet.main'],['styles','styles'],...sheets.map((_,i)=>['worksheets/sheet'+(i+1),'worksheet'])].map(([n,t])=>'<Override PartName="/xl/'+n+'.xml" ContentType="'+type+t+'+xml"/>').join('')+'</Types>')
 add('_rels/.rels',relationships([['officeDocument','xl/workbook.xml']]))
 add('xl/workbook.xml','<workbook xmlns="'+ns+'" xmlns:r="'+rel+'"><sheets>'+sheets.map(([label],i)=>'<sheet name="'+label+'" sheetId="'+(i+1)+'" r:id="rId'+(i+1)+'"/>').join('')+'</sheets><calcPr calcId="191029" calcMode="auto" fullCalcOnLoad="1"/></workbook>')
 add('xl/_rels/workbook.xml.rels',relationships([...sheets.map((_,i)=>['worksheet','worksheets/sheet'+(i+1)+'.xml']),['styles','styles.xml']]))
 add('xl/styles.xml',styles)
 sheets.forEach(([name,data],i)=>add('xl/worksheets/sheet'+(i+1)+'.xml',data))
 return zipSync(entries,{level:3,mtime:new Date(2020,0,1)})
}
