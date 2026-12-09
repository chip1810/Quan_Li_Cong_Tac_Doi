import React from "react";
import { Icon } from "../../components/ui/Icon.jsx";
import { today,num } from "../../utils/format.js";
export function ResourceOverview({kind,rows}) {
 const count=(predicate)=>rows.filter(predicate).length;
 let tiles=[["Bản ghi phù hợp",rows.length,kind,"rose"]];
 if(kind==='tasks') tiles.push(["Đã hoàn thành",count(r=>r.status==='Hoàn thành'),"tasks","green"],["Chờ duyệt",count(r=>r.status==='Chờ duyệt'),"plans","amber"],["Quá hạn",count(r=>r.dueDate&&r.dueDate<today()&&!['Hoàn thành','Chờ duyệt'].includes(r.status)),"alert","blue"]);
 else if(kind==='activities'||kind==='social') tiles.push(["Lịch từ hôm nay",count(r=>r.date>=today()),"years","blue"],["Lượt học sinh ghi nhận",rows.reduce((a,r)=>a+Number(r.studentCount||0),0),"students","green"],["Lượt giáo viên ghi nhận",rows.reduce((a,r)=>a+Number(r.teacherCount||0),0),"teachers","amber"]);
 else if(kind==='students') tiles.push(["Đội viên",count(r=>r.membership==='Đội viên'),"members","green"],["Nhi đồng",count(r=>r.membership==='Nhi đồng'),"students","blue"],["Chưa kết nạp",count(r=>r.membership==='Chưa kết nạp'),"years","amber"]);
 else if(kind==='plans') tiles.push(["Dự kiến",count(r=>r.status==='Dự kiến'),"years","blue"],["Đang thực hiện",count(r=>r.status==='Đang thực hiện'),"tasks","amber"],["Hoàn thành",count(r=>r.status==='Hoàn thành'),"activities","green"]);
 else return null;
 return <div className="overview-grid">{tiles.map(([label,n,icon,tone])=><section key={label} className="overview-tile"><span className={'overview-icon '+tone}><Icon name={icon} size={21}/></span><div><span className="muted small">{label}</span><strong>{num(n)}</strong></div></section>)}</div>;
}
