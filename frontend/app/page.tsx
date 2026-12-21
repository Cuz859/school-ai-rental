"use client";
import { useEffect, useState } from "react";

const API = "";
type Venue = {id:number;name:string;location:string;capacity:number;status:string;description:string};
type Equipment = {id:number;name:string;category:string;total:number;available:number};
type Booking = {id:number;applicant:string;purpose:string;venue_name:string;start_at:string;end_at:string;status:string};

export default function Home() {
  const [tab,setTab] = useState("總覽");
  const [venues,setVenues] = useState<Venue[]>([]);
  const [equipment,setEquipment] = useState<Equipment[]>([]);
  const [bookings,setBookings] = useState<Booking[]>([]);
  const [error,setError] = useState("");
  const [applicant,setApplicant] = useState("");
  const [purpose,setPurpose] = useState("");
  const [venue,setVenue] = useState("");
  const [start,setStart] = useState("");
  const [end,setEnd] = useState("");
  const [newVenue,setNewVenue] = useState("");
  const [newEquipment,setNewEquipment] = useState("");

  async function load(){
    try {
      const [v,e,b] = await Promise.all([
        fetch(`${API}/api/venues`),fetch(`${API}/api/equipment`),fetch(`${API}/api/bookings`)
      ]);
      if(!v.ok||!e.ok||!b.ok) throw new Error("API 回應異常");
      setVenues(await v.json()); setEquipment(await e.json()); setBookings(await b.json()); setError("");
    } catch { setError("目前無法連線到後端 API。請確認 Docker 服務已啟動。"); }
  }
  useEffect(()=>{load();},[]);
  async function submitBooking(){
  if(!applicant||!purpose||!start||!end){
    alert("請填寫申請人、用途及起訖時間");
    return;
  }

  try {
    const r = await fetch(`${API}/api/bookings`, {
      method: "POST",
      headers: {"Content-Type":"application/json"},
      body: JSON.stringify({
        applicant,
        purpose,
        venue_name: venue,
        start_at: start,
        end_at: end
      })
    });

    if(!r.ok){
      const message = await r.text();
      alert(`送出失敗（HTTP ${r.status}）：${message}`);
      return;
    }

    setApplicant("");
    setPurpose("");
    setStart("");
    setEnd("");
    await load();
    alert("申請已送出（目前狀態：待審核）");

  } catch(error) {
    alert(`連線錯誤：${String(error)}`);
  }
}
    if(!applicant||!purpose||!start||!end){alert("請填寫申請人、用途及起訖時間");return;}
    const r=await fetch(`${API}/api/bookings`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({applicant,purpose,venue_name:venue,start_at:start,end_at:end})});
    if(!r.ok){alert("送出失敗，請檢查時間設定");return;}
    setApplicant("");setPurpose("");setStart("");setEnd("");await load();alert("申請已送出（目前狀態：待審核）");
  }
  async function addVenue(){
    if(!newVenue.trim())return;
    await fetch(`${API}/api/venues`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({name:newVenue,location:"待補充",capacity:0,description:""})});
    setNewVenue("");load();
  }
  async function addEquipment(){
    if(!newEquipment.trim())return;
    await fetch(`${API}/api/equipment`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({name:newEquipment,category:"一般器材",total:1})});
    setNewEquipment("");load();
  }
  async function review(id:number,decision:string){
    await fetch(`${API}/api/bookings/${id}/review?decision=${encodeURIComponent(decision)}`,{method:"POST"});
    load();
  }
  const pending=bookings.filter(b=>b.status==="待審核").length;
  return <div className="shell">
    <aside className="side"><div className="brand">✦ 校園智慧租借</div><div className="navs">
      {["總覽","場地管理","器材管理","租借申請","申請審核"].map(x=><a key={x} className={`nav ${tab===x?"active":""}`} onClick={()=>setTab(x)}>{x}</a>)}
    </div></aside>
    <main className="main">
      <div className="top"><div><div className="muted">CAMPUS RESOURCE MANAGEMENT</div><h1 style={{margin:"6px 0",fontSize:26}}>{tab}</h1><div className="muted">場地與器材，一站式管理</div></div><button className="btn secondary" onClick={load}>↻ 重新整理</button></div>
      {error&&<div className="notice">{error}</div>}
      {tab==="總覽"&&<>
        <div className="grid">
          <div className="card"><div className="muted">可租借場地</div><div className="stat">{venues.length}</div></div>
          <div className="card"><div className="muted">器材品項</div><div className="stat">{equipment.length}</div></div>
          <div className="card"><div className="muted">租借申請</div><div className="stat">{bookings.length}</div></div>
          <div className="card"><div className="muted">待審核</div><div className="stat">{pending}</div></div>
        </div>
        <div className="section card"><div className="sectionhead"><h3>最近租借申請</h3><span className="muted">最新申請在前</span></div><BookingTable rows={bookings.slice(0,5)} /></div>
        <div className="notice">AI 助理預留區：下一階段將加入自然語言查詢、場地推薦、器材建議及規則式審核。</div>
      </>}
      {tab==="場地管理"&&<div className="card"><div className="sectionhead"><h3>場地清單</h3></div><div className="formrow"><input placeholder="新增場地名稱" value={newVenue} onChange={e=>setNewVenue(e.target.value)}/><button className="btn" onClick={addVenue}>新增場地</button></div><table className="table"><thead><tr><th>場地</th><th>位置</th><th>容納人數</th><th>狀態</th></tr></thead><tbody>{venues.map(v=><tr key={v.id}><td>{v.name}</td><td>{v.location}</td><td>{v.capacity}</td><td><span className="pill">{v.status}</span></td></tr>)}</tbody></table></div>}
      {tab==="器材管理"&&<div className="card"><div className="sectionhead"><h3>器材庫存</h3></div><div className="formrow"><input placeholder="新增器材名稱" value={newEquipment} onChange={e=>setNewEquipment(e.target.value)}/><button className="btn" onClick={addEquipment}>新增器材</button></div><table className="table"><thead><tr><th>器材</th><th>分類</th><th>總數</th><th>可用數量</th></tr></thead><tbody>{equipment.map(e=><tr key={e.id}><td>{e.name}</td><td>{e.category}</td><td>{e.total}</td><td>{e.available}</td></tr>)}</tbody></table></div>}
      {tab==="租借申請"&&<div className="card"><h3>建立租借申請</h3><div className="formrow"><input placeholder="申請人姓名" value={applicant} onChange={e=>setApplicant(e.target.value)}/><input placeholder="活動用途" value={purpose} onChange={e=>setPurpose(e.target.value)}/></div><div className="formrow"><select value={venue} onChange={e=>setVenue(e.target.value)}><option value="">不租借場地（僅器材）</option>{venues.map(v=><option key={v.id}>{v.name}</option>)}</select><label className="muted">開始 <input type="datetime-local" value={start} onChange={e=>setStart(e.target.value)}/></label><label className="muted">結束 <input type="datetime-local" value={end} onChange={e=>setEnd(e.target.value)}/></label></div><button className="btn" onClick={submitBooking}>送出申請</button><p className="muted">此版本為 MVP 示範流程，尚未啟用正式時段衝突及身分驗證。</p></div>}
      {tab==="申請審核"&&<div className="card"><h3>申請審核</h3><table className="table"><thead><tr><th>申請人／用途</th><th>場地</th><th>時間</th><th>狀態</th><th>操作</th></tr></thead><tbody>{bookings.map(b=><tr key={b.id}><td>{b.applicant}<br/><span className="muted">{b.purpose}</span></td><td>{b.venue_name||"僅器材"}</td><td>{b.start_at}<br/>{b.end_at}</td><td>{b.status}</td><td>{b.status==="待審核"&&<><button className="btn" onClick={()=>review(b.id,"核准")}>核准</button> <button className="btn secondary" onClick={()=>review(b.id,"退回")}>退回</button></>}</td></tr>)}</tbody></table></div>}
    </main>
  </div>;
}
function BookingTable({rows}:{rows:Booking[]}) {
  return <table className="table"><thead><tr><th>申請人</th><th>用途</th><th>場地</th><th>狀態</th></tr></thead><tbody>{rows.map(b=><tr key={b.id}><td>{b.applicant}</td><td>{b.purpose}</td><td>{b.venue_name||"僅器材"}</td><td><span className="pill">{b.status}</span></td></tr>)}</tbody></table>;
}
