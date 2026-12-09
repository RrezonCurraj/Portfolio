"use client";

import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { FallingBadges } from "@/components/ui/FallingBadges";
import { portfolioCopy, portfolioData } from "@/data/portfolio";
import profileImage from "@/images/profile.png";
import styles from "./MobilePortfolio.module.css";

const { personal } = portfolioData;
const copy = portfolioCopy.mobilePortfolio;

export function MobilePortfolio() {
  return (
    <div className={styles.portfolio}>
      <section id="home" className="section-shell" aria-labelledby="hero-heading">
        <FallingBadges labels={copy.badges} hint={copy.badgeHint} />
        <div className={styles.profile}>
          <Image src={profileImage} alt="" width={60} height={80} className={styles.avatar} />
          <div>
            <h1 id="hero-heading" className={styles.name} tabIndex={-1}>{personal.name}</h1>
            <p className={styles.role}>{personal.role}</p>
          </div>
        </div>
        <p className={styles.bio}>{personal.bio}</p>
        <div className={styles.links}>
          <a href={personal.github} target="_blank" rel="noopener noreferrer">GitHub <ArrowUpRight size={15} /></a>
          <a href={personal.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn <ArrowUpRight size={15} /></a>
          <a href={`mailto:${personal.email}`}>{copy.email} <ArrowUpRight size={15} /></a>
          <a href="/Rrezon_Curraj_CV.pdf" download>{portfolioCopy.hero.cv} <ArrowUpRight size={15} /></a>
        </div>
      </section>
    </div>
  );
}
