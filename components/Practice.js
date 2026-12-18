import Head from "next/head";
import Link from "next/link";
import { Nav } from "./ui";
import Footer from "./Footer";
import s from "./Practice.module.css";
export default function Practice({
  title,
  path,
  description,
  other,
  children,
}) {
  return (
    <>
      <Head>
        <title>{title} | LeO AI</title>
        <meta name="description" content={description} />
        <link rel="canonical" href={"https://www.learningonline.ai/" + path} />
      </Head>
      <div className={s.chrome}>
        <Nav />
      </div>
      <main className={s.page}>
        <div className={s.wrap}>
          <div className={s.chrome}>
            <Link href="/">LeO AI</Link>　/　
            <Link href={other[0]}>{other[1]} →</Link>
          </div>
          <h1>{title}</h1>
          <p>{description}</p>
          {children}
        </div>
      </main>
      <div className={s.chrome}>
        <Footer />
      </div>
    </>
  );
}
