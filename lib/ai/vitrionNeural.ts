import { z } from 'zod';

export const NeuralContextSchema = z.object({
  engineId: z.string().default('VITRION-TB-01'),
  flightState: z.string().default('CRUISE'),
  rpm: z.number().default(4650),
  egtAvg: z.number().default(760),
  egt3: z.number().default(760),
  chtAvg: z.number().default(126),
  oilPressure: z.number().default(4.2),
  oilTemperature: z.number().default(95),
  fuelFlow: z.number().default(19.2),
  vibrationRms: z.number().default(3.1),
  batteryVoltage: z.number().default(28.2),
  efficiency: z.number().default(32),
  overallHealth: z.number().default(95),
  healthStatus: z.string().default('NORMAL'),
  anomalyScore: z.number().default(0.12),
  anomalyClassification: z.string().default('NORMAL'),
  sensorConfidence: z.number().default(98),
  rulHours: z.number().default(250),
  rulInterval: z.tuple([z.number(), z.number()]).default([210, 290]),
  activeFaults: z
    .array(
      z.object({
        faultName: z.string(),
        probability: z.number(),
        severity: z.string(),
        explanation: z.string(),
        affectedSubsystem: z.string(),
      })
    )
    .default([]),
  residuals: z
    .array(
      z.object({
        parameter: z.string(),
        label: z.string(),
        actual: z.number(),
        expected: z.number(),
        normalizedResidual: z.number(),
        unit: z.string(),
      })
    )
    .default([]),
});

export type NeuralContext = z.infer<typeof NeuralContextSchema>;

export const NeuralChatRequestSchema = z.object({
  message: z.string().min(1).max(2000),
  language: z.enum(['en', 'hi']).default('en'),
  plainLanguage: z.boolean().default(false),
  context: NeuralContextSchema.optional(),
  history: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant']),
        content: z.string().max(4000),
      })
    )
    .max(16)
    .default([]),
});

export interface NeuralResponsePayload {
  reply: string;
  mode: 'LOCAL_GROUNDED' | 'LLM_PROVIDER';
  provider: string;
  suggestedRoute?: { label: string; href: string };
  recordedFacts: string[];
  disclaimer: string;
}

const ROUTE_SUGGESTIONS: { keywords: string[]; label: string; href: string }[] = [
  { keywords: ['twin', '3d', 'explode', 'anatomy'], label: 'Open 3D Digital Twin', href: '/digital-twin' },
  { keywords: ['telemetry', 'channel', 'sensor', 'pulse', 'egt', 'cht'], label: 'Open Pulse Telemetry', href: '/telemetry' },
  { keywords: ['xai', 'residual', 'explain', 'diagnostic', 'hypothesis'], label: 'Open Explainable AI Studio', href: '/diagnostics' },
  { keywords: ['rul', 'remaining', 'life', 'forecast', 'degradation'], label: 'Open Predictive Analytics', href: '/rul' },
  { keywords: ['fault', 'inject', 'lab', 'experiment', 'scenario'], label: 'Open Virtual Research Lab', href: '/fault-lab' },
  { keywords: ['replay', 'history', 'timeline', 'time machine'], label: 'Open Historical Replay', href: '/mission-replay' },
  { keywords: ['maintenance', 'inspect', 'record', 'task'], label: 'Open Maintenance Workspace', href: '/maintenance' },
  { keywords: ['report', 'export', 'pdf', 'csv'], label: 'Open Report Generator', href: '/reports' },
  { keywords: ['validation', 'accuracy', 'f1', 'metric', 'benchmark'], label: 'Open Validation Metrics', href: '/validation' },
];

export function findSuggestedRoute(query: string): { label: string; href: string } | undefined {
  const lower = query.toLowerCase();
  const hit = ROUTE_SUGGESTIONS.find((r) => r.keywords.some((kw) => lower.includes(kw)));
  return hit ? { label: hit.label, href: hit.href } : undefined;
}

/**
 * Deterministic, data-grounded local assistant used when no external LLM API key is configured.
 * Strictly distinguishes recorded telemetry/model outputs from explanatory guidance.
 */
export function buildLocalGroundedReply(
  query: string,
  ctx: NeuralContext,
  language: 'en' | 'hi',
  plainLanguage: boolean
): NeuralResponsePayload {
  const q = query.toLowerCase();
  const suggestedRoute = findSuggestedRoute(q);
  const topResiduals = [...ctx.residuals]
    .sort((a, b) => Math.abs(b.normalizedResidual) - Math.abs(a.normalizedResidual))
    .slice(0, 3);

  const recordedFacts = [
    `Engine ${ctx.engineId} (${ctx.flightState} @ ${ctx.rpm} RPM): Composite Health ${ctx.overallHealth}% (${ctx.healthStatus})`,
    `Anomaly Score: ${ctx.anomalyScore} (${ctx.anomalyClassification}), Sensor Confidence: ${ctx.sensorConfidence}%`,
    `Thermal: EGT Avg ${ctx.egtAvg}°C (Cyl 3: ${ctx.egt3}°C), CHT Avg ${ctx.chtAvg}°C`,
    `Fluid & Mechanics: Oil ${ctx.oilPressure} bar / ${ctx.oilTemperature}°C, Vibration ${ctx.vibrationRms} mm/s, Fuel ${ctx.fuelFlow} L/h`,
    `Prognostic RUL Estimate: ${ctx.rulHours} hrs (80% interval: [${ctx.rulInterval[0]}, ${ctx.rulInterval[1]}] hrs)`,
  ];

  if (language === 'hi') {
    const faultLine =
      ctx.activeFaults.length > 0
        ? `सक्रिय सिम्युलेटेड दोष: ${ctx.activeFaults[0].faultName} (मॉडल स्कोर: ${ctx.activeFaults[0].probability}%, गंभीरता: ${ctx.activeFaults[0].severity})।`
        : 'वर्तमान सिम्युलेटेड टेलीमेट्री में कोई सक्रिय दोष वर्गीकृत नहीं है।';

    const reply = plainLanguage
      ? `**रिकॉर्ड किए गए डेटा (Recorded State):**\nइंजन ${ctx.engineId} अभी ${ctx.flightState} अवस्था (${ctx.rpm} RPM) में है। समग्र स्वास्थ्य स्कोर ${ctx.overallHealth}% (${ctx.healthStatus}) और सेंसर गुणवत्ता ${ctx.sensorConfidence}% है। ${faultLine}\n\n**सरल व्याख्या (Generated Explanation):**\nयह डेटा दिखाता है कि इंजन की प्रमुख प्रणालियाँ (तापमान ${ctx.chtAvg}°C, तेल दबाव ${ctx.oilPressure} bar, कंपन ${ctx.vibrationRms} mm/s) सिंथेटिक मानकों के अनुसार कैसी चल रही हैं। कोई भी अनुमान केवल शोध और शैक्षिक प्रदर्शन के लिए है, वास्तविक उड़ान सुरक्षा निर्णय के लिए नहीं।`
      : `**रिकॉर्डेड टेलीमेट्री और मॉडल आउटपुट:**\n- स्वास्थ्य सूचकांक: ${ctx.overallHealth}% (${ctx.healthStatus})\n- विसंगति (Anomaly) स्कोर: ${ctx.anomalyScore} (${ctx.anomalyClassification})\n- मुख्य थर्मल रीडिंग: EGT Avg ${ctx.egtAvg}°C, Cyl 3 EGT ${ctx.egt3}°C, CHT Avg ${ctx.chtAvg}°C\n- RUL (अनुमानित शेष उपयोगी जीवन): ${ctx.rulHours} घंटे [${ctx.rulInterval[0]}–${ctx.rulInterval[1]}h]\n- ${faultLine}\n\n**व्याख्या व सीमाएँ:**\nयह विश्लेषण सिंथेटिक ग्रे-बॉक्स भौतिकी मॉडल पर आधारित है। वास्तविक हार्डवेयर पर लागू करने से पहले मॉडल सीमाओं और सेंसर गुणवत्ता (${ctx.sensorConfidence}%) की जांच आवश्यक है।`;

    return {
      reply,
      mode: 'LOCAL_GROUNDED',
      provider: 'VITRION Local Grounded Engine',
      suggestedRoute,
      recordedFacts,
      disclaimer:
        'स्थानीय ग्राउंडेड मोड: केवल वर्तमान सिंथेटिक डेटा पर आधारित व्याख्या। कोई बाहरी LLM कुंजी कॉन्फ़िगर नहीं है।',
    };
  }

  // English deterministic grounded reasoning
  let explanationBlock = '';

  if (q.includes('limit') || q.includes('accurate') || q.includes('trust') || q.includes('uncertain')) {
    explanationBlock = plainLanguage
      ? 'This platform runs on synthetic test-bench equations rather than live engine hardware. The RUL prediction intervals and fault scores help explore how diagnostics behave, but they are not validated airworthiness or maintenance deadlines.'
      : 'VITRION 3.0 operates on synthetic 4-stroke aero-piston telemetry and a simplified grey-box thermodynamic baseline. Notice that in `ml/evaluation_metrics.json` (3,800 synthetic frames), overall accuracy is 54.84% with 61.0% F1 and 7.25% filtered false-alarm rate — demonstrating why sensor-quality damping, persistence filtering, and explicit uncertainty bounds are essential rather than trusting raw point predictions.';
  } else if (q.includes('anomal') || q.includes('fault') || q.includes('diagnos') || q.includes('why')) {
    if (ctx.activeFaults.length > 0) {
      const f = ctx.activeFaults[0];
      explanationBlock = plainLanguage
        ? `The diagnostic rules currently flag "${f.faultName}" in ${f.affectedSubsystem}. In plain terms, one or more channels departed from what the physics baseline expects at ${ctx.rpm} RPM, so the system suggests inspecting ${f.affectedSubsystem} in this research scenario.`
        : `Active synthetic fault detected: **${f.faultName}** (model-assigned score ${f.probability}%, severity ${f.severity}). Model rationale: ${f.explanation} Largest grey-box residual departures: ${topResiduals.map((r) => `${r.label}: ${r.normalizedResidual > 0 ? '+' : ''}${r.normalizedResidual}σ`).join(', ') || 'within nominal bounds'}.`;
    } else {
      explanationBlock = plainLanguage
        ? `Right now all monitored engine signals match expected bench values for ${ctx.flightState} mode, with no active faults flagged.`
        : `No active fault classes are triggered. Current anomaly score is ${ctx.anomalyScore} (${ctx.anomalyClassification}), and top grey-box normalized residuals remain within nominal thresholds (${topResiduals.map((r) => `${r.label}: ${r.normalizedResidual}σ`).join(', ') || '0σ'}).`;
    }
  } else if (q.includes('rul') || q.includes('life') || q.includes('remain') || q.includes('forecast')) {
    explanationBlock = plainLanguage
      ? `Based on the current synthetic wear rate, the model estimates around ${ctx.rulHours} simulated operating hours before health reaches the 40% benchmark threshold (between ${ctx.rulInterval[0]} and ${ctx.rulInterval[1]} hours).`
      : `The trend-based RUL estimator projects **${ctx.rulHours} hrs** median until the 40% benchmark health threshold, bounded by an 80% interval of **[${ctx.rulInterval[0]}, ${ctx.rulInterval[1]}] hrs**. This widens automatically whenever sensor confidence (${ctx.sensorConfidence}%) drops or conditions leave the calibrated operating envelope.`;
  } else if (q.includes('cylinder') || q.includes('egt') || q.includes('cht') || q.includes('component') || q.includes('engine')) {
    explanationBlock = plainLanguage
      ? `Think of this 4-cylinder engine like four matched pistons turning one shaft. CHT (${ctx.chtAvg}°C) measures how hot the cylinder metal heads are, while EGT (${ctx.egtAvg}°C) measures exhaust heat leaving each cylinder. Comparing Cylinder 3 (${ctx.egt3}°C) against the others reveals uneven combustion or sensor drift.`
      : `In the 4-cylinder horizontally opposed educational model, EGT (avg ${ctx.egtAvg}°C, Cyl 3 ${ctx.egt3}°C) tracks exhaust gas enthalpy per cylinder while CHT (avg ${ctx.chtAvg}°C) tracks cylinder head thermal soak. Cross-checking EGT against CHT and vibration (${ctx.vibrationRms} mm/s) helps distinguish real combustion imbalance from single-thermocouple drift.`;
  } else {
    const faultNote =
      ctx.activeFaults.length > 0
        ? `Active synthetic fault: ${ctx.activeFaults[0].faultName} (${ctx.activeFaults[0].severity}).`
        : 'No active synthetic faults are currently injected.';
    explanationBlock = plainLanguage
      ? `Your simulated engine (${ctx.engineId}) is in ${ctx.flightState} mode with ${ctx.overallHealth}% overall health and ${ctx.sensorConfidence}% sensor quality. ${faultNote}`
      : `Summary for ${ctx.engineId} in ${ctx.flightState}: overall health is ${ctx.overallHealth}% (${ctx.healthStatus}), anomaly score is ${ctx.anomalyScore} (${ctx.anomalyClassification}), and sensor confidence is ${ctx.sensorConfidence}%. ${faultNote} Largest physics residuals: ${topResiduals.map((r) => `${r.label} ${r.normalizedResidual > 0 ? '+' : ''}${r.normalizedResidual}σ`).join(', ') || 'none'}.`;
  }

  const reply = [
    `**Recorded Application State (Synthetic Telemetry & Model Outputs)**`,
    `- **Engine / Mode:** ${ctx.engineId} · ${ctx.flightState} at ${ctx.rpm} RPM`,
    `- **Health & Anomaly:** ${ctx.overallHealth}% (${ctx.healthStatus}) · Anomaly ${ctx.anomalyScore} (${ctx.anomalyClassification}) · Sensor Quality ${ctx.sensorConfidence}%`,
    `- **Key Channels:** EGT Avg ${ctx.egtAvg}°C (Cyl 3: ${ctx.egt3}°C) · CHT Avg ${ctx.chtAvg}°C · Oil ${ctx.oilPressure} bar / ${ctx.oilTemperature}°C · Vib ${ctx.vibrationRms} mm/s · RUL ${ctx.rulHours}h [${ctx.rulInterval[0]}–${ctx.rulInterval[1]}h]`,
    ``,
    `**Generated Explanation (${plainLanguage ? 'Plain Language' : 'Engineering Detail'})**`,
    explanationBlock,
  ].join('\n');

  return {
    reply,
    mode: 'LOCAL_GROUNDED',
    provider: 'VITRION Local Grounded Engine',
    suggestedRoute,
    recordedFacts,
    disclaimer:
      'Local Grounded Mode active (no external LLM API key configured). All figures above reflect live synthetic state; never use for real hardware clearance.',
  };
}
