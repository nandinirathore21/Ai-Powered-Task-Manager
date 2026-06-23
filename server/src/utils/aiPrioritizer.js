const mockAIPrioritizer = (description) => {
  const desc = description ? description.toLowerCase() : "";
  
  let priority = "Medium";
  let tags = ["General"];

  if (desc.includes("urgent") || desc.includes("fix") || desc.includes("bug") || desc.includes("error") || desc.includes("crash")) {
    priority = "High";
    tags = ["BugFix", "Urgent"];
  } 
  else if (desc.includes("buy") || desc.includes("shop") || desc.includes("order") || desc.includes("market")) {
    priority = "Low";
    tags = ["Shopping", "Personal"];
  } 
  else if (desc.includes("learn") || desc.includes("study") || desc.includes("read") || desc.includes("course") || desc.includes("exam")) {
    priority = "Medium";
    tags = ["Learning", "Academic"];
  }
  else if (desc.includes("meeting") || desc.includes("call") || desc.includes("interview") || desc.includes("discuss")) {
    priority = "High";
    tags = ["Professional", "Meetings"];
  }

  return { priority, tags };
};

module.exports = mockAIPrioritizer;