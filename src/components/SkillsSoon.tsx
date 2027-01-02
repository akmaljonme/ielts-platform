import Link from "next/link";

export default function SkillsSoon() {
  return (
    <section className="card mx-auto my-10 max-w-lg space-y-4 p-8 text-center">
      <p className="eyebrow">Writing · Speaking</p>
      <h1 className="text-3xl font-bold">Tez orada</h1>
      <p>Bu bo‘limlar tayyorlanmoqda. Hozir Reading va Listening mashqlarini bajarishingiz mumkin.</p>
      <div className="flex flex-wrap justify-center gap-2">
        <Link className="btn-primary" href="/reading">Reading</Link>
        <Link className="btn-secondary" href="/listening">Listening</Link>
      </div>
    </section>
  );
}
