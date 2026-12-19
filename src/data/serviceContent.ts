import type { ServiceSlug } from "./serviceRoutes";

export interface ServiceTopic {
  title: string;
  items: [title: string, detail: string][];
}

interface ServiceContent {
  headline: string;
  intro: string;
  flow: [title: string, detail: string][];
  topics: ServiceTopic[];
  faq?: [question: string, answer: string][];
}

function topic(title: string, ...items: ServiceTopic["items"]): ServiceTopic {
  return { title, items };
}

export const serviceContent: Record<ServiceSlug, ServiceContent> = {
  "call-center-dialer": {
    headline: "One workspace for calls, campaigns, and agents",
    intro: "Bring queues, dialing modes, customer records, and supervisor tools together. Start with the calling workflow your team needs, then adapt it as your contact center grows.",
    flow: [
      ["Set up a campaign", "Choose an inbound queue or an outbound dialing mode, then assign agents and lead rules."],
      ["Connect the right agent", "Match calls to the campaign’s routing rules and give the agent the customer context."],
      ["Review the outcome", "Record dispositions and use reporting to compare reach, response, and agent activity."],
    ],
    topics: [
      topic("Five ways to dial", ["Auto and power", "Automate a contact list or keep an individual agent’s dialing queue moving."], ["Preview and progressive", "Give the agent time to review a record or place one call for each ready agent."], ["Predictive", "Adjust dialing pace based on availability, answer rates, and campaign controls."]),
      topic("What teams can configure", ["Campaign controls", "Adjust routing, queue behavior, and calling rules for different teams or shifts."], ["Agent and admin workspaces", "Give agents scripts and call controls while administrators manage campaigns, permissions, and reporting."], ["Analytics and updates", "Use operational dashboards to review campaign performance and plan software updates around the deployment."]),
      topic("Implementation and support", ["Flexible rollout", "Choose a configuration that fits the size of the team and can expand with additional queues or campaigns."], ["Ongoing assistance", "Work with KingAsterisk on installation, troubleshooting, and support coverage for your deployment."], ["Match the configuration to the workload", "Prioritize the routing, integrations, and automation the team will actually use."]),
    ],
    faq: [
      ["What should I look for in contact center software?", "Compare call routing, CRM integration, reporting, campaign controls, and whether the platform can support your expected agent count."],
      ["Can a small team use it?", "Yes. A small team can start with one queue or campaign and add agents and dialing modes as its needs grow."],
      ["What controls help teams manage calling requirements?", "Ask about opt-out handling, caller ID, recording notices, and reporting. Your team should confirm the requirements that apply to each campaign and region."],
    ],
  },
  "auto-dialer": {
    headline: "Move through outbound lists with less manual dialing",
    intro: "An auto dialer reads from an approved contact list and places calls according to campaign rules. Agents can spend more time on conversations and follow-ups.",
    flow: [
      ["Load contacts", "Import a list or pull records from the CRM. Check for duplicates, invalid numbers, and exclusions."],
      ["Dial and connect", "Apply the campaign’s dialing rules and route answered calls to eligible agents."],
      ["Record results", "Store dispositions, recordings where enabled, and call metrics for follow-up and reporting."],
    ],
    topics: [
      topic("Benefits for outbound teams", ["Agent time and call accuracy", "Dial from validated records to reduce manual entry and the idle time between calls."], ["Lead management and operating costs", "Prioritize the queue so agents spend their time where it matters most."], ["Wait times and reporting", "Review connection times, call lengths, and agent activity as the campaign runs."]),
      topic("Campaign tools", ["Pacing and detection", "Use predictive, progressive, or power dialing where appropriate, with answering machine detection where configured."], ["Recording and conferencing", "Review calls for training and let agents bring a colleague into a conversation."], ["CRM and analytics", "Keep call history with customer records and track performance from the same workflow."], ["Global outreach and announcements", "Configure local calling and language routing where supported, or deliver approved prerecorded messages."]),
      topic("Admin and agent views", ["Admin workspace", "Prepare lists, campaigns, routing, and reports."], ["Agent workspace", "See the customer record, handle the call, and capture the outcome before continuing."]),
    ],
  },
  "power-dialer": {
    headline: "Keep the next outbound call ready",
    intro: "A power dialer moves through a prioritized queue when the agent is available. It suits sales and follow-up teams that want a consistent pace with direct control over each conversation.",
    flow: [
      ["Prioritize leads", "Sort the outbound queue by campaign rules, lead rank, or follow-up priority."],
      ["Place the next call", "Dial the next eligible contact when the agent is ready, or use click-to-dial for a specific record."],
      ["Log and continue", "Record the outcome, schedule a callback if needed, and continue through the queue."],
    ],
    topics: [
      topic("Where power dialing fits", ["Outbound sales and follow-up", "Reduce gaps between calls and work a list in an order agents and supervisors can follow."], ["A consistent agent experience", "Give agents customer history while the dialer handles the next number."], ["When to pick another pace", "Use preview dialing for more preparation time or predictive pacing for high-volume teams with different staffing needs."]),
      topic("Controls and workflow", ["CRM and lead ranking", "Bring customer records into the queue and rank leads according to campaign priorities."], ["Call handling and localization", "Use click-to-dial, pacing controls, and multilingual support where configured."], ["Reporting and scale", "Watch real-time activity and connection rates as agent and campaign volumes change."], ["Campaign safeguards", "Keep approved contacts, exclusions, and dialing controls in the campaign configuration."]),
    ],
  },
  "preview-dialer": {
    headline: "Know who you’re calling before you dial",
    intro: "Preview dialing puts the customer record in front of the agent before placing a call. It’s designed for conversations where preparation and accuracy matter.",
    flow: [
      ["Open a lead", "Load the contact, history, and campaign notes from the CRM or the calling list."],
      ["Review the context", "Read previous outcomes and the call script. Decide whether to dial now or schedule a follow-up."],
      ["Capture the result", "Save the call outcome and notes so the next conversation starts with the right information."],
    ],
    topics: [
      topic("Why agents use preview dialing", ["Preparation and personalization", "Review the record to tailor the opening and avoid asking customers to repeat information."], ["Timing and accuracy", "Call only when ready, confirm contact details, and schedule the next conversation at a suitable time."], ["Better-qualified conversations", "Give agents context for sales, support, or account follow-ups where the quality of the conversation matters."]),
      topic("Agent and supervisor tools", ["Contact records and scripts", "Present current details and talk tracks together from the campaign or linked CRM."], ["Logging and scheduling", "Record dispositions and notes, and arrange callbacks as part of the same workflow."], ["Analytics, adherence, and supervision", "Use live activity and review tools to monitor the campaign and support agents."]),
    ],
  },
  "predictive-dialer": {
    headline: "Set the right pace for high-volume outbound calls",
    intro: "Predictive dialing uses call and agent activity to choose when to place the next calls. Supervisors can tune the pace as staffing, answer rates, and campaign requirements change.",
    flow: [
      ["Check campaign conditions", "Observe agent availability, answer rates, recent calls, and the campaign’s pacing settings."],
      ["Place and route calls", "Dial at the configured pace and send live answers to available agents according to routing rules."],
      ["Adjust the pace", "Review connects, abandoned calls, and outcomes. Change pacing when the campaign conditions change."],
    ],
    topics: [
      topic("When it makes sense", ["Larger outbound queues", "Keep eligible agents connected to more live conversations as call volume increases."], ["Lead and cost management", "Work structured lists and use performance reports to estimate staffing needs."], ["Campaign oversight", "Manage contact rules and review engagement and connection rates as part of daily operations."]),
      topic("Key dialing controls", ["Automatic dialing and pacing", "Adjust dialing volume in response to campaign conditions and agent availability."], ["Routing and forwarding", "Route or transfer answered calls using campaign rules and agent availability."], ["Abandonment and voicemail detection", "Monitor abandonment, tune pacing, and configure how the campaign handles detected voicemail."], ["CRM and call review", "Store outcomes in the CRM and use call reports to evaluate the campaign."]),
    ],
  },
  "progressive-dialer": {
    headline: "Dial when the agent is ready",
    intro: "Progressive dialing places the next call when an eligible agent becomes available. That keeps outbound work moving at a measured pace.",
    flow: [
      ["Wait for agent availability", "Check the agent’s current state and choose the next eligible lead."],
      ["Dial one contact", "Apply time-zone rules and connect the call as the agent becomes available."],
      ["Wrap up and repeat", "Show the script, capture the outcome, and dial the next record after wrap-up."],
    ],
    topics: [
      topic("Benefits of a steady campaign", ["Agent efficiency and flow", "Reduce manual dialing while keeping one ready agent available for each new call."], ["Customer experience", "Use the agent’s CRM context and limit delays after an answer."], ["Campaign safeguards", "Apply time-zone, contact, and recording settings as appropriate to the deployment."]),
      topic("Operational tools", ["Automatic dialing and readiness checks", "Start the next attempt when the agent can take it."], ["Voicemail and live transfers", "Configure voicemail detection and send live calls to colleagues when needed."], ["CRM and customizable scripts", "Present the record and a campaign-specific talk track."], ["Recording and monitoring", "Review calls and performance with the configured monitoring and recording tools."]),
    ],
  },
  "custom-vicidial": {
    headline: "Make your existing VICIdial work the way your team does",
    intro: "Adapt the VICIdial setup you already run. KingAsterisk can redesign interfaces, connect data, and change workflows around the needs of agents, supervisors, and administrators.",
    flow: [
      ["Review your installation", "Identify the VICIdial and ViciBox versions, pain points, and the roles affected by the change."],
      ["Design the changes", "Agree on layouts, field mappings, campaign behavior, reporting, and the integrations to build."],
      ["Build and validate", "Develop the customization, test it against agent and admin workflows, then deploy and support it."],
    ],
    topics: [
      topic("Areas you can customize", ["Admin theme", "Rework menus, dashboards, and management tools around daily operations."], ["Agent interface", "Adapt call controls, lead information, scripts, and screen layout."], ["CRM and APIs", "Connect lead and customer data, call outcomes, and reporting to your CRM."], ["Dashboards and reports", "Show the performance indicators your supervisors use."], ["Campaigns", "Change campaign settings, rules, and agent workflows."], ["Forms and fields", "Add data-entry fields, dispositions, and scripts specific to your process."], ["Branding and themes", "Adapt navigation and visual branding to the environment your team uses."], ["Custom functionality", "Extend the standard setup when your workflow needs additional steps or controls."]),
      topic("What the live workflow looks like", ["Inbound and outbound", "Route inbound calls through call distribution and manage outbound attempts through campaign rules."], ["Agent workspace", "Agents log in, handle calls and lead records, and save the outcome."], ["Supervisor workspace", "Monitor live activity and use reports to review queues and campaign results."]),
      topic("Why teams request different setups", ["Different workflows", "Shape screens around the steps a particular operation follows."], ["Different users", "Keep agent tools focused while giving admin and supervisor roles broader controls."], ["Different goals", "Choose what to change based on the visibility, speed, or integration your team needs."], ["Deployment and support", "Test against the installed versions, refine with users, and plan the rollout around the live environment."]),
    ],
    faq: [
      ["Can you customize my current VICIdial setup?", "Yes. The team can review the existing installation before planning changes to interfaces, themes, reports, and workflows."],
      ["Can both admin and agent interfaces be customized?", "Yes. Admin menus and dashboards can be adapted along with agent layouts, fields, scripts, and call controls."],
      ["Can you connect my CRM?", "The team can plan an integration around the CRM and APIs available for leads, customer data, and call outcomes."],
      ["Can you build a custom theme?", "Yes. A custom theme can reflect your branding and navigation preferences. The team reviews the applicable VICIdial and ViciBox versions first."],
      ["What do you need to begin?", "Share your current version, implementation details, and the changes you’re looking for. Screenshots of the existing workflow are helpful."],
    ],
  },
  "crm-dialer": {
    headline: "Call from the customer record and keep the history together",
    intro: "Put calling controls alongside CRM data so agents can dial, see the customer’s context, and log the outcome in the same workflow.",
    flow: [
      ["Open the CRM record", "Review the customer’s contact details and existing call history."],
      ["Start the call", "Use click-to-call or a dialing queue. Show the relevant record when a call is connected."],
      ["Write back the outcome", "Save notes, disposition, and call activity for follow-up, reports, and coaching."],
    ],
    topics: [
      topic("Calling and customer context", ["Click-to-call and automated dialing", "Start from a CRM record or work a configured contact queue."], ["Call information and screen pops", "Show relevant customer history and lead data when the call reaches the agent."], ["Recording, logs, and analytics", "Review call outcomes, recordings where enabled, and campaign activity."]),
      topic("Integration and rollout", ["Direct calling", "For compatible setups, use the CRM’s calling workflow without a separate external API in the calling path."], ["Practical setup", "Keep records current, train agents on dispositions, and review which reports the team actually uses."], ["Troubleshooting", "Check connection settings, call permissions, and record matching when activity does not appear as expected."]),
      topic("Teams that use a CRM dialer", ["Real estate, insurance, and finance", "Keep scheduled follow-ups and customer history together."], ["Healthcare", "Manage permitted reminders and service follow-ups with access rules suited to the workflow."], ["Telemarketing and e-commerce", "Coordinate outbound lists, sales calls, and customer follow-up."]),
      topic("What teams gain", ["Fewer tool switches", "Agents can move from customer context to dialing and note-taking inside the same workflow."], ["Clearer sales follow-up", "Use dispositions and callbacks to pick up the conversation after the first call."], ["Better visibility", "Compare activity and results using call data associated with customer records."]),
    ],
  },
  "asterisk-development": {
    headline: "Build call logic around your business with Asterisk",
    intro: "Configure Asterisk to support the routing, integrations, and communication tools your organization relies on. Work can start with a new deployment or an existing system.",
    flow: [
      ["Map the call paths", "Identify extensions, destinations, working hours, and exception routes."],
      ["Build the dial plan", "Configure routing, prompts, protocol connections, and integrations using the appropriate Asterisk interfaces."],
      ["Test and operate", "Validate normal and fallback scenarios. Plan monitoring, training, and future maintenance."],
    ],
    topics: [
      topic("Core telephony capabilities", ["Scalability and protocols", "Adapt the architecture as demand grows and connect compatible voice systems."], ["Call routing and IVR", "Use dial plans, menus, and routing rules to direct calls."], ["Voicemail and conferencing", "Provide message handling and multi-party communication."], ["Reliability and access", "Plan system access, monitoring, and availability around your environment."]),
      topic("Development work", ["Installation and configuration", "Set up the Asterisk environment and configure endpoints, routing, and supporting services."], ["Custom development", "Develop dial plans and integrations using AMI or AGI where appropriate."], ["Cluster setup", "Plan a multi-server deployment for the workload and failover needs."]),
      topic("Ongoing support", ["Maintenance", "Troubleshoot issues and review changes to the running setup."], ["Training", "Walk administrators through the system and common operational tasks."], ["Consultancy", "Review your current environment and agree on what a new or changed configuration needs to deliver."]),
    ],
  },
  "pbx-solution": {
    headline: "Make every business call easier to route",
    intro: "A PBX brings extensions, external lines, and call rules together. It directs callers to the right person or team and manages what happens when no one can answer.",
    flow: [
      ["Receive the call", "An external call arrives at the business number and enters the configured call route."],
      ["Choose a destination", "Send the call to an auto-attendant menu, an extension, or a team queue."],
      ["Handle unanswered calls", "Apply forwarding, voicemail, or after-hours rules and pass messages to the right team."],
    ],
    topics: [
      topic("Call-control features", ["Auto-attendant", "Greet callers and offer destinations without requiring a receptionist for each call."], ["Forwarding and extensions", "Route calls between teams or to an alternate destination when needed."], ["Voicemail to email", "Deliver recorded messages to an inbox where the workflow supports it."]),
      topic("What a PBX improves", ["Customer experience", "Get callers to the appropriate person with fewer manual transfers."], ["Team productivity", "Manage internal and external calling rules in one system."], ["Operational efficiency", "Keep call handling and extension management consistent as the business grows."]),
    ],
  },
  "multi-language-dialer": {
    headline: "Give callers and agents the right language from the start",
    intro: "Use localized prompts and agent interfaces alongside language-based routing. The setup can match separate teams, queues, and markets within one contact center.",
    flow: [
      ["Identify the preferred language", "Use a menu choice, contact data, or detection where configured."],
      ["Route to the right queue", "Play localized prompts and match the caller to an agent with the appropriate language."],
      ["Review by language", "Use reporting to see outcomes and demand by language or region."],
    ],
    topics: [
      topic("Language and routing features", ["Detection and multilingual IVR", "Offer language selections and choose prompts for the caller’s preferred language."], ["Intelligent routing and agent tools", "Send callers to the matching queue and provide an interface agents can use comfortably."], ["Interpretation and reporting", "Plan translation or interpretation where required and review metrics by language."]),
      topic("Multilingual projects", ["Configuration and support", "Plan which languages, prompts, queues, and agent screens need to be localized."], ["Rollout", "Test language selection, fallback behavior, and agent availability for each market."]),
      topic("Where it’s useful", ["E-commerce and travel", "Support shoppers and travelers across different markets."], ["Healthcare and financial services", "Handle permitted service and support calls through the appropriate language queues."], ["Government services", "Give a multilingual audience a way to reach the correct department or help desk."]),
    ],
  },
  "avatar-dialer": {
    headline: "Use prerecorded responses in agent-led calls",
    intro: "An avatar dialer gives agents a library of approved voice clips to play during a conversation. The agent remains in control and can choose the response that fits the caller’s answer.",
    flow: [
      ["Load approved clips", "Create and organize greetings, responses, and follow-up prompts for the campaign."],
      ["Connect and listen", "The dialer connects a call. An agent listens and selects the suitable clip or live response."],
      ["Qualify and follow up", "Record the outcome, pass a qualified lead along, and use reports to refine the campaign."],
    ],
    topics: [
      topic("Campaign controls", ["Dialing and pacing", "Automate contact attempts and configure the pace around available agents."], ["Lead priority and CRM", "Work higher-priority leads and record outcomes in the connected system."], ["Reporting and safeguards", "Review campaign activity and configure appropriate consent and exclusion controls."]),
      topic("How teams use it", ["Consistent responses", "Use approved clips for common answers while agents handle questions and exceptions."], ["Qualification and productivity", "Help agents qualify leads and record outcomes using a repeatable conversation workflow."], ["Campaign results", "Compare response and follow-up rates to understand how the script performs."]),
      topic("Adapt the clip library by industry", ["Healthcare and real estate", "Prepare approved responses for appointment follow-ups and property inquiries."], ["Financial services and online shopping", "Use consistent language for permitted campaigns and routine follow-ups."], ["Education, travel, hospitality, and telecom", "Adapt greetings and response options to the service, audience, and campaign goals."]),
    ],
  },
  "ivr-solution": {
    headline: "Help callers reach the right place faster",
    intro: "Create voice menus and automated routing for inbound calls. A well-planned IVR can answer routine questions, collect information, and transfer callers to the appropriate team.",
    flow: [
      ["Play a greeting", "The caller hears an opening message for the current time or department."],
      ["Collect a choice", "The caller uses a keypad or supported voice input to choose a service."],
      ["Resolve or transfer", "Provide a self-service answer or route the call to a queue with the appropriate context."],
    ],
    topics: [
      topic("Menu and routing tools", ["Voice menus and customized messages", "Create greetings and choices suited to your services, language needs, and operating hours."], ["Routing and queue management", "Direct calls by menu option, availability, or configured business rules."], ["Self-service", "Handle repeat requests before escalation when an automated answer is suitable."], ["Analytics and reporting", "Review menu selections, queue activity, and transfer patterns."]),
      topic("Link IVR to customer data", ["CRM integration", "Use authorized customer data to identify a record or pass useful context to an agent."], ["Agent handoff", "Route unresolved requests to a queue that can handle the query."]),
      topic("Benefits for callers and teams", ["Faster resolution", "Reduce unnecessary transfers by directing the call to the right resource."], ["Customer experience", "Give callers clearer paths and consistent messages."], ["Agent productivity", "Reserve agent time for conversations that need personal support."]),
    ],
  },
  "voice-broadcasting-software": {
    headline: "Reach a contact list with one recorded message",
    intro: "Plan and send prerecorded announcements to approved contacts. Interactive options can collect responses or direct recipients to a live team.",
    flow: [
      ["Prepare the campaign", "Choose the audience, upload an approved recording, and configure response options."],
      ["Schedule delivery", "Set calling windows, retries, and the rules that apply to unanswered calls."],
      ["Review and respond", "Track delivery and keypad responses, then route requested follow-ups to the team."],
    ],
    topics: [
      topic("Broadcast controls", ["Message and contact management", "Create a message for the campaign and organize the approved audience by list."], ["Voice-to-text and recording", "Capture responses or keep records where the deployment supports it."], ["IVR and retries", "Use keypad options for follow-up and configure repeat attempts for eligible calls."]),
      topic("What scheduled broadcasting supports", ["Audience engagement", "Deliver consistent information and offer a response path when appropriate."], ["Scale and cost control", "Plan large batches without asking staff to make each call manually."], ["Flexible communication", "Schedule broadcasts and adjust the queue or message for each campaign."]),
      topic("Use cases", ["Appointments and alerts", "Send reminders or timely notifications to the appropriate audience."], ["Polls and surveys", "Gather responses with configured interactive options."], ["Public outreach and business communication", "Use approved announcements for civic outreach or routine business updates."]),
    ],
  },
  "cluster-dialer-setup": {
    headline: "Distribute contact center work across multiple servers",
    intro: "A cluster shares dialing and call-management work across nodes. KingAsterisk can plan a topology around your agent count, traffic patterns, and continuity needs.",
    flow: [
      ["Plan capacity", "Review expected traffic, application components, and central management requirements."],
      ["Distribute the workload", "Assign call handling across nodes and apply balancing and health checks."],
      ["Test continuity", "Check how calls and management tools behave under load and during a node failure."],
    ],
    topics: [
      topic("Cluster capabilities", ["Scalability and load balancing", "Spread work across nodes and add capacity as the operation grows."], ["Availability and recovery", "Plan failover, recovery, and monitoring around the services that need to stay available."], ["Centralized management", "Manage campaigns and agent operations without treating each node as a separate contact center."]),
      topic("Deployment and operations", ["Architecture review", "Choose the node layout, network requirements, and management tools for the workload."], ["Rollout and testing", "Configure the cluster, test traffic distribution, and validate failover behavior."], ["Support", "Review operations and respond to changes in capacity or reliability requirements."]),
      topic("Operational benefits", ["Agent experience", "Keep agents working against shared campaigns while the underlying workload is distributed."], ["Business continuity", "Reduce the impact of an unavailable node when the topology, data, and fallback routes are configured for it."], ["Capacity and costs", "Add capacity where it is needed and review resource use before expanding."]),
    ],
  },
};
