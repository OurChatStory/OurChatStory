"use client";

import React from "react";
import { IntroContent, IntroContentProps } from "./IntroContent";

const Intro: React.FC<IntroContentProps> = (props) => {
  return <IntroContent {...props} />;
};

export default Intro;
