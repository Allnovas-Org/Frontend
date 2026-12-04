import React from "react";
import assert from "node:assert/strict";
import test from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import AboutMeSection from "./About/AboutMeSection";
import SkillsSection from "./Skills/SkillsSection";
import BasicInfoSection from "./BasicInfo/BasicInfoSection";
import BasicInfoModal from "./BasicInfo/BasicInfoModal";

test("original profile sections render supplied freelancer data instead of samples", () => {
	const html = renderToStaticMarkup(<>
		<BasicInfoSection data={{ location: "Ghana", languages: ["English (Fluent)"], averageHourlyRate: "USD 30/hour", totalJobsCompleted: null, recommendations: null, education: "Example University", educationDetail: "Degree", certificationProvider: null, certification: null }} unavailableText="Not available" />
		<AboutMeSection showEdit bio="Actual bio" title="Designer" shortBio="Actual summary" experience={3} languages={["English"]} tools={[{ name: "Figma", proficiency_level: "Expert" }]} onSaveBio={async () => true} onSaveTools={async () => true} />
		<SkillsSection showEdit skills={["Accessibility"]} onSave={async () => true} />
	</>);
	assert.match(html, /Actual bio/);
	assert.match(html, /Accessibility/);
	assert.match(html, /Figma \(Expert\)/);
	assert.match(html, /Example University/);
	assert.match(html, /USD 30\/hour/);
	assert.doesNotMatch(html, /40 Jobs Completed|Obafemi|4\+ Years/);
});

test("basic info uses the existing edit control to offer supported profile editors", () => {
	const html = renderToStaticMarkup(<>
		<BasicInfoSection data={{ location: null, languages: [], averageHourlyRate: null, totalJobsCompleted: null, recommendations: null, education: null, educationDetail: null, certificationProvider: null, certification: null }} onEdit={() => {}} />
		<BasicInfoModal onClose={() => {}} onChanged={() => {}} />
	</>);
	assert.match(html, /Edit Basic Info/);
	assert.match(html, /Languages/);
	assert.match(html, /Education/);
	assert.match(html, /Hourly rate and availability/);
});
