import Link from "next/link";
import { excerpt, formatDate, getLatestPosts } from "@/lib/posts";
import { site } from "@/lib/site";
import TapTempo from "./TapTempo";

export const dynamic = "force-dynamic";

const courses = [
  {
    code: "BLS",
    name: "Basic Life Support",
    who: "For healthcare professionals and anyone whose job requires BLS.",
    skills: ["High-quality CPR for adults, children and infants", "Using an AED", "Relieving choking"],
  },
  {
    code: "ACLS",
    name: "Advanced Cardiovascular Life Support",
    who: "For clinicians who direct or take part in managing cardiac arrest.",
    skills: ["Recognizing and treating arrest rhythms", "Airway management and medications", "Leading a resuscitation team"],
  },
  {
    code: "PALS",
    name: "Pediatric Advanced Life Support",
    who: "For clinicians who respond to emergencies in infants and children.",
    skills: ["Systematic pediatric assessment", "Respiratory emergencies and shock", "Pediatric cardiac arrest"],
  },
];

async function latestPosts() {
  try {
    return await getLatestPosts(3);
  } catch (error) {
    // The homepage should stay up even when the database doesn't.
    console.error("Loading latest posts failed", error);
    return [];
  }
}

export default async function Home() {
  const posts = await latestPosts();

  return (
    <>
      <section className="hero">
        <div className="shell hero-grid">
          <div className="hero-copy">
            <h1>Be ready before the code is called.</h1>
            <p>
              CPR Cart offers American Heart Association BLS, ACLS and PALS courses. Call or email to ask about class
              times.
            </p>
            <div className="actions">
              <a className="button" href={site.phoneHref}>
                Call {site.phone}
              </a>
              <a className="button button-quiet" href={`mailto:${site.email}`}>
                Email us
              </a>
            </div>
          </div>

          <div className="cart" id="courses">
            <h2 className="visually-hidden">Courses</h2>
            <div className="cart-top" aria-hidden="true" />
            <div className="cart-body">
              {courses.map((course, index) => (
                <details key={course.code} name="course" className="drawer" open={index === 0}>
                  <summary>
                    <span className="drawer-code">{course.code}</span>
                    <span className="drawer-name">{course.name}</span>
                    <span className="drawer-handle" aria-hidden="true" />
                  </summary>
                  <div className="drawer-inside">
                    <p>{course.who}</p>
                    <ul>
                      {course.skills.map((skill) => (
                        <li key={skill}>{skill}</li>
                      ))}
                    </ul>
                    <a href={`mailto:${site.email}?subject=${encodeURIComponent(`${course.code} course`)}`}>
                      Ask about {course.code}
                    </a>
                  </div>
                </details>
              ))}
            </div>
            <div className="cart-wheels" aria-hidden="true">
              <span />
              <span />
            </div>
          </div>
        </div>
      </section>

      <section className="tempo">
        <div className="shell tempo-grid">
          <TapTempo />
          <div>
            <h2>100 to 120 compressions a minute.</h2>
            <p>
              That&apos;s the rate for CPR, and the circle is beating at 110. Tap it to find out how close you are. In
              class you&apos;ll practice the rest: depth, full recoil and as few pauses as possible.
            </p>
          </div>
        </div>
      </section>

      {posts.length > 0 && (
        <section className="shell latest">
          <div className="latest-head">
            <h2>Latest posts</h2>
            <Link href="/posts">See all posts</Link>
          </div>
          <ul className="post-list">
            {posts.map((post) => (
              <li key={post.id}>
                <time dateTime={post.createdAt.toISOString()}>{formatDate(post.createdAt)}</time>
                <div>
                  <h3>
                    <Link href={`/posts/${post.id}`}>{post.title}</Link>
                  </h3>
                  <p>{excerpt(post.content)}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="contact">
        <div className="shell">
          <h2>Need a card, or need to renew one?</h2>
          <p>Tell us which course you need and we&apos;ll take it from there.</p>
          <div className="contact-lines">
            <a href={site.phoneHref}>{site.phone}</a>
            <a href={`mailto:${site.email}`}>{site.email}</a>
          </div>
        </div>
      </section>
    </>
  );
}
