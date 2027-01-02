import assert from "node:assert/strict";
import test from "node:test";
import {calendar,localDay,dateKey,focusFor} from "../src/lib/schedule.ts";
test("Toshkentda yarim tun va hafta chegarasi",()=>{
 assert.equal(dateKey(localDay(Date.parse("2027-12-31T19:00Z"))),"2028-01-01");
 assert.equal(focusFor(6,30),"Haftalik tekshiruv");
 assert.equal(focusFor(7,30),"Reading");
 assert.equal(focusFor(1,60),"Listening + Reading");
});
test("ICS — kabisa yilida uch kun, UTC va vaqt chegaralari",()=>{
 const params=new URLSearchParams("start=2028-02-28&until=2028-03-01&time=00:30&minutes=60&cycle=5");
 const feed=calendar(params);
 assert.equal(feed.match(/BEGIN:VEVENT/g).length,3);
 assert.ok(feed.includes("DTSTART:20280227T193000Z\r\nDTEND:20280227T203000Z"));
 assert.ok(feed.includes("Haftalik tekshiruv"));
 for(const [key,value] of [["time","24:01"],["start","2027-02-29"],["until","2030-01-01"],["minutes","-2"],["cycle","9"]]){
  const edited=new URLSearchParams(params); edited.set(key,value);
  assert.equal(calendar(edited),null);
 }
});

test("O‘tgan sana jadvalni yopmaydi, kelajakdagi chegara saqlanadi",async()=>{
 const {studyWindow}=await import("../src/lib/schedule.ts");
 const today=localDay(Date.parse("2027-01-02T00:00:00+05:00"));
 assert.deepEqual(studyWindow("2011-10-02",today),{expired:true,last:Infinity});
 assert.deepEqual(studyWindow("",today),{expired:false,last:Infinity});
 assert.equal(studyWindow("2027-01-02",today).last,today-1);
 assert.equal(studyWindow("2027-01-10",today).last,today+7);
});

test("Obuna vaqtni yangilaydi, tadbir ID o‘zgarmaydi",async()=>{
 const {liveCalendar}=await import("../src/lib/schedule.ts");
 const now=Date.parse("2027-01-02T10:00:00+05:00");
 const data={minutes:60,clock:"18:00",exam:"2027-01-04",days:0,version:Math.floor(now/1000)};
 const feed=liveCalendar(data,"sample",now);
 const changed=liveCalendar({...data,clock:"16:30",version:data.version+1},"sample",now);
 assert.equal(feed.match(/UID:.+/)[0],changed.match(/UID:.+/)[0]);
 assert.match(feed,/DTSTART:20270102T130000Z/);
 assert.match(changed,/DTSTART:20270102T113000Z/);
 assert.equal(changed.match(/BEGIN:VEVENT/g).length,2);
 assert.equal(liveCalendar({...data,exam:"2011-10-02"},"sample",now).match(/BEGIN:VEVENT/g).length,366);
});
