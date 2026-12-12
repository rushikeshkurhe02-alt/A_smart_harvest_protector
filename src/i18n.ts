import type { LanguageCode, SectionId } from './types';

export interface SectionLocaleCopy {
  name: string;
  shortName: string;
  subtitle: string;
  methodTag: string;
  statusMessages: {
    normal: string;
    earlyWarning: string;
    confirmedAlert: string;
    calibrating: string;
    offline: string;
  };
  scenariosTitle: string;
  scenarios: Record<string, string>;
  alertsCause: Record<string, string>;
  alertsAction: {
    warning: string;
    confirmed: string;
  };
  about: {
    overviewTitle: string;
    overviewText: string;
    sensorsTitle: string;
    sensorsList: Array<{ name: string; role: string; meaning: string }>;
    outputsTitle: string;
    outputsList: string;
    levelsTitle: string;
    levels: {
      normal: string;
      earlyWarning: string;
      confirmedAlert: string;
    };
    limitsText: string;
    flowchartTitle: string;
  };
  insights: {
    ruleActionsTitle: string;
    normalAction: string;
    warningAction: string;
    confirmedAction: string;
    humNote: string;
    tempNote: string;
  };
}

export interface LocaleBundle {
  appName: string;
  tagline: string;
  footerDisclaimer: string;
  nav: {
    live: string;
    alerts: string;
    history: string;
    insights: string;
    device: string;
    about: string;
    backToHome: string;
  };
  header: {
    live: string;
    offline: string;
    demo: string;
    mute: string;
    unmute: string;
    lightTheme: string;
    darkTheme: string;
    language: string;
  };
  landing: {
    heroTitle: string;
    heroDesc: string;
    choosePrompt: string;
    openMonitor: string;
    lastUpdated: string;
    neverUpdated: string;
    continueLast: string;
    isolationNote: string;
  };
  statusLabels: {
    NORMAL: string;
    EARLY_WARNING: string;
    CONFIRMED_ALERT: string;
    CALIBRATING: string;
    OFFLINE: string;
  };
  live: {
    updatedAt: string;
    calibratingLeft: string;
    offlineNotice: string;
    noDataYet: string;
    enableNotifications: string;
    notificationsEnabled: string;
    deviceStatusRow: string;
    online: string;
    offline: string;
    lastSeen: string;
    fanLabel: string;
    fanOn: string;
    fanOff: string;
    buzzerLabel: string;
    buzzerActive: string;
    buzzerQuiet: string;
    liveChartTitle: string;
    liveChartSub: string;
    demoBanner: string;
    gasTrendTitle: string;
    gasTrendCaption: string;
    gasThresholdLabel: string;
    earNoseTitle: string;
    earLabel: string;
    noseLabel: string;
    earNoseCaption: string;
    fusionAgreed: string;
    fusionWaiting: string;
    aboveQuiet: string;
    soundEvents: string;
    highFlag: string;
    normalFlag: string;
    infoFlagTemp: string;
    infoFlagHum: string;
  };
  metrics: {
    metric_temp: string;
    metric_hum: string;
    metric_fill: string;
    metric_gas_index: string;
    metric_sound: string;
    metric_fan: string;
    distanceUnder: string;
    rawAdc: string;
    tempTooltip: string;
    humTooltip: string;
    fillTooltip: string;
    gasTooltip: string;
    soundTooltip: string;
    fanTooltip: string;
    baselineQuiet: string;
  };
  alerts: {
    title: string;
    subtitle: string;
    filterAll: string;
    filterWarning: string;
    filterConfirmed: string;
    markAllRead: string;
    unreadLabel: string;
    emptyTitle: string;
    emptyDesc: string;
    recommendedAction: string;
  };
  history: {
    title: string;
    subtitle: string;
    rangeDay: string;
    range7d: string;
    range30d: string;
    rangeCustom: string;
    fromDate: string;
    toDate: string;
    applyRange: string;
    downloadCsv: string;
    downloadAlertsCsv: string;
    highestGas: string;
    avgTemp: string;
    avgHum: string;
    timeInWarning: string;
    timeInAlert: string;
    minutesUnit: string;
    emptyChart: string;
    loadingHistory: string;
    seriesToggleLabel: string;
  };
  device: {
    title: string;
    subtitle: string;
    connectionStatus: string;
    restUrlLabel: string;
    payloadLabel: string;
    curlLabel: string;
    copyBtn: string;
    copiedBtn: string;
    sendTestBtn: string;
    sendingTest: string;
    testSent: string;
    testError: string;
    demoDisabledHint: string;
    hardwareSummary: string;
  };
  insights: {
    title: string;
    subtitle: string;
    forecastTitle: string;
    forecastDisclaimer: string;
    etaLabel: string;
    etaAlreadyHigh: string;
    etaStable: string;
    etaMinutes: string;
    etaHours: string;
    slopeLabel: string;
    actualSeries: string;
    forecastSeries: string;
    thresholdSeries: string;
    aiAdvisorTitle: string;
    aiAdvisorDesc: string;
    aiAdvisorBtn: string;
    aiAdvisorLoading: string;
    aiDisclaimer: string;
    aiError: string;
  };
  common: {
    loading: string;
    errorTitle: string;
    retry: string;
    sec: string;
    ago: string;
    justNow: string;
  };
  sections: Record<SectionId, SectionLocaleCopy>;
}

const EN: LocaleBundle = {
  appName: 'Smart Harvest Protector',
  tagline: 'Post-harvest storage spoilage monitoring',
  footerDisclaimer: 'Prototype. Relative indices, not calibrated measurements.',
  nav: {
    live: 'Live',
    alerts: 'Alerts',
    history: 'History',
    insights: 'Insights',
    device: 'Device',
    about: 'About',
    backToHome: 'All Units',
  },
  header: {
    live: 'LIVE',
    offline: 'OFFLINE',
    demo: 'DEMO DATA',
    mute: 'Mute alert tone',
    unmute: 'Unmute alert tone',
    lightTheme: 'Switch to light theme',
    darkTheme: 'Switch to dark theme',
    language: 'Language',
  },
  landing: {
    heroTitle: 'Select a storage monitoring unit',
    heroDesc:
      'Two independent ESP32 hardware modules monitor produce with dedicated sensors, thresholds, and alert histories.',
    choosePrompt: 'Choose a storage category to view live readings',
    openMonitor: 'Open Monitor',
    lastUpdated: 'Last updated',
    neverUpdated: 'No readings yet',
    continueLast: 'Last viewed unit',
    isolationNote:
      'Each unit runs on an isolated data channel and sensor configuration.',
  },
  statusLabels: {
    NORMAL: 'NORMAL',
    EARLY_WARNING: 'EARLY WARNING',
    CONFIRMED_ALERT: 'CONFIRMED ALERT',
    CALIBRATING: 'CALIBRATING',
    OFFLINE: 'OFFLINE',
  },
  live: {
    updatedAt: 'Updated',
    calibratingLeft: 'Sensor warm-up in progress',
    offlineNotice:
      'Device has not reported in over 20 seconds. Last received values are dimmed.',
    noDataYet: 'Waiting for first reading from unit...',
    enableNotifications: 'Enable browser alerts',
    notificationsEnabled: 'Browser alerts on',
    deviceStatusRow: 'Hardware Telemetry',
    online: 'Online',
    offline: 'Offline',
    lastSeen: 'Last seen',
    fanLabel: 'Fan',
    fanOn: 'ON',
    fanOff: 'OFF',
    buzzerLabel: 'Buzzer',
    buzzerActive: 'Active',
    buzzerQuiet: 'Quiet',
    liveChartTitle: 'Recent 2-Hour Trend',
    liveChartSub: 'Logged every 5 minutes plus live reading',
    demoBanner: 'Demo Simulator (runs locally in your browser)',
    gasTrendTitle: 'Spoilage gas trend',
    gasTrendCaption: 'Confirmed when gas stays high for 3 readings in a row',
    gasThresholdLabel: '1.25 Early Warning',
    earNoseTitle: 'Ear + Nose Cross-Validation',
    earLabel: 'Ear (Sound)',
    noseLabel: 'Nose (Gas)',
    earNoseCaption: 'Alert is confirmed only when both agree',
    fusionAgreed: 'Both Signals Agree',
    fusionWaiting: 'Single or Quiet',
    aboveQuiet: 'above quiet',
    soundEvents: 'Sound events',
    highFlag: 'HIGH',
    normalFlag: 'NORMAL',
    infoFlagTemp: 'Warm (>30°C)',
    infoFlagHum: 'Humid (>=65%)',
  },
  metrics: {
    metric_temp: 'Temperature',
    metric_hum: 'Humidity',
    metric_fill: 'Fill Level',
    metric_gas_index: 'Gas Index',
    metric_sound: 'Sound Level',
    metric_fan: 'Ventilation Fan',
    distanceUnder: 'Sensor gap',
    rawAdc: 'ADC raw',
    tempTooltip: 'Measured by DHT22. Temperatures >= 30°C show an advisory flag.',
    humTooltip: 'Measured by DHT22. Humidity >= 65% RH encourages mold and rot.',
    fillTooltip: 'Measured by HC-SR04 ultrasonic sensor from lid to produce surface.',
    gasTooltip:
      'MQ-135 reading divided by clean-air baseline (1.00 = clean air). Relative index, not ppm.',
    soundTooltip:
      'INMP441 digital microphone relative level in dBFS compared with quiet baseline.',
    fanTooltip:
      'Relay-controlled exhaust fan. Turns ON automatically for at least 30 s on confirmed alert.',
    baselineQuiet: 'Quiet baseline',
  },
  alerts: {
    title: 'Alert History',
    subtitle: 'Recent state escalations logged by this unit',
    filterAll: 'All',
    filterWarning: 'Early Warning',
    filterConfirmed: 'Confirmed Alert',
    markAllRead: 'Mark all as read',
    unreadLabel: 'New',
    emptyTitle: 'No alerts recorded',
    emptyDesc: 'Storage conditions have remained within normal bounds for this filter.',
    recommendedAction: 'Recommended action',
  },
  history: {
    title: 'Historical Data & Export',
    subtitle: 'Analyze recorded 5-minute intervals and export CSV logs',
    rangeDay: 'Day',
    range7d: '7 Days',
    range30d: '30 Days',
    rangeCustom: 'Custom',
    fromDate: 'From',
    toDate: 'To',
    applyRange: 'Apply',
    downloadCsv: 'Download CSV',
    downloadAlertsCsv: 'Download alerts CSV',
    highestGas: 'Highest Gas Index',
    avgTemp: 'Avg Temperature',
    avgHum: 'Avg Humidity',
    timeInWarning: 'Time in Early Warning',
    timeInAlert: 'Time in Confirmed Alert',
    minutesUnit: 'min',
    emptyChart: 'No logged readings found in this date range.',
    loadingHistory: 'Loading history...',
    seriesToggleLabel: 'Visible metrics',
  },
  device: {
    title: 'Device Link & Setup',
    subtitle: 'Endpoint details and connectivity verification for this ESP32 unit',
    connectionStatus: 'Connection Status',
    restUrlLabel: 'Firebase REST Endpoint (PUT every ~5 s)',
    payloadLabel: 'Expected JSON Payload',
    curlLabel: 'Test with curl',
    copyBtn: 'Copy',
    copiedBtn: 'Copied',
    sendTestBtn: 'Send test reading',
    sendingTest: 'Sending...',
    testSent: 'Test reading written to Firebase.',
    testError: 'Failed to write test reading.',
    demoDisabledHint:
      'Live Firebase environment variables are not set. Add VITE_FIREBASE_* keys to test live writes.',
    hardwareSummary: 'Hardware Module Specification',
  },
  insights: {
    title: 'Storage Insights & Forecast',
    subtitle: 'Statistical trend projection and rule-based storage guidance',
    forecastTitle: 'Gas Index Linear Trend Projection',
    forecastDisclaimer:
      'Statistical linear estimate fitted to recent 30–60 gas index readings. Not a biological spoilage guarantee.',
    etaLabel: 'Estimated time until early warning (1.25)',
    etaAlreadyHigh: 'Already at or above early-warning level (1.25)',
    etaStable: 'Stable or decreasing trend (not approaching threshold)',
    etaMinutes: 'min (statistical estimate)',
    etaHours: 'hrs (statistical estimate)',
    slopeLabel: 'Current slope',
    actualSeries: 'Recorded Gas Index',
    forecastSeries: 'Linear projection',
    thresholdSeries: '1.25 Early Warning',
    aiAdvisorTitle: 'Storage Advisory Brief',
    aiAdvisorDesc:
      'Generate plain-language guidance based strictly on this unit’s current readings.',
    aiAdvisorBtn: 'Get Advisory Note',
    aiAdvisorLoading: 'Analyzing unit metrics...',
    aiDisclaimer: 'Advisory only — inspect produce physically before taking treatment action.',
    aiError: 'Advisory service is temporarily unavailable.',
  },
  common: {
    loading: 'Loading...',
    errorTitle: 'Unable to load unit data',
    retry: 'Retry',
    sec: 's',
    ago: 'ago',
    justNow: 'just now',
  },
  sections: {
    onion_potato: {
      name: 'Onion & Potato',
      shortName: 'Onion + Potato',
      subtitle: 'Gas-based spoilage detection unit',
      methodTag: 'Gas + Climate Sensing',
      statusMessages: {
        normal: 'Storage looks fine',
        earlyWarning: 'Spoilage smell is rising. Check the stock and ventilate.',
        confirmedAlert:
          'Spoilage detected. Remove affected onions or potatoes and ventilate now.',
        calibrating: 'Gas sensor warming up. Live status will appear shortly.',
        offline: 'Onion & Potato unit is offline.',
      },
      scenariosTitle: 'Onion & Potato Demo Scenarios',
      scenarios: {
        normal: 'Normal',
        humidity: 'Humidity rising',
        gas: 'Gas rising',
        confirmed: 'Confirmed spoilage',
      },
      alertsCause: {
        gas: 'Gas high',
      },
      alertsAction: {
        warning: 'Inspect top crates for dampness and open vents to circulate air.',
        confirmed:
          'Remove rotting tubers or bulbs immediately and keep ventilation fan running.',
      },
      about: {
        overviewTitle: 'How Onion & Potato Monitoring Works',
        overviewText:
          'Stored onions and potatoes release volatile spoilage gases when soft rot or sprouting begins. This unit tracks volatile gas buildup alongside temperature, humidity, and bin fill level, activating the ventilation fan automatically when spoilage is confirmed.',
        sensorsTitle: 'Sensors on This Unit',
        sensorsList: [
          {
            name: 'MQ-135 Gas Sensor',
            role: 'Spoilage volatile gas detection',
            meaning:
              'Compares current air reading with clean-air baseline. Values >= 1.25 indicate rising spoilage smell.',
          },
          {
            name: 'DHT22 Sensor',
            role: 'Temperature & Relative Humidity',
            meaning:
              'Tracks heat (>= 30°C) and moisture (>= 65% RH) that accelerate rot; shown as advisory flags.',
          },
          {
            name: 'HC-SR04 Ultrasonic Sensor',
            role: 'Stock Fill Level',
            meaning:
              'Measures distance from bin lid to crop surface to estimate storage capacity percentage.',
          },
        ],
        outputsTitle: 'On-Device Outputs',
        outputsList:
          'Red and Green status LEDs, local alert buzzer, and relay-switched ventilation fan.',
        levelsTitle: 'Alert Levels & Recommended Response',
        levels: {
          normal: 'Gas index is below 1.25. Maintain routine airflow checks.',
          earlyWarning:
            'Gas index reached >= 1.25 (stays active until below 1.15). Inspect stock and improve ventilation.',
          confirmedAlert:
            'Gas index stayed >= 1.25 for 3 consecutive readings. Remove affected stock immediately; fan runs for at least 30 s.',
        },
        limitsText:
          'Gas index is a relative indicator compared with a clean-air baseline. It is not a calibrated ppm value. Thresholds are provisional until tested on real stock.',
        flowchartTitle: 'Onion & Potato Decision Logic',
      },
      insights: {
        ruleActionsTitle: 'Rule-Based Guidance',
        normalAction:
          'Gas and climate are within normal ranges. Keep airflow vents clear and perform weekly visual sorting.',
        warningAction:
          'Gas index is elevated. Check lower layers for moisture condensation or sprouting bulbs and turn on cross-ventilation.',
        confirmedAction:
          'Sustained high gas detected across 3 readings. Separate decaying onions or potatoes immediately to prevent spread.',
        humNote:
          'Humidity is >= 65% RH. High moisture speeds up tuber rot; increase dry airflow.',
        tempNote:
          'Temperature is >= 30°C. Cool shaded airflow helps prevent rapid sprouting and decay.',
      },
    },
    grain: {
      name: 'Grain Storage',
      shortName: 'Grain',
      subtitle: 'Acoustic + gas cross-validation unit',
      methodTag: 'Acoustic + Gas Fusion',
      statusMessages: {
        normal: 'No signs of insects or spoilage',
        earlyWarning: 'One warning signal. Inspect the grain.',
        confirmedAlert:
          'Insects and spoilage gas detected together. Inspect and treat the affected stock now.',
        calibrating: 'Sensors warming up. Live status will appear shortly.',
        offline: 'Grain unit is offline.',
      },
      scenariosTitle: 'Grain Demo Scenarios',
      scenarios: {
        normal: 'Normal',
        humidity: 'Humidity rising',
        gas: 'Gas rising (fungus)',
        sound: 'Insect sounds',
        confirmed: 'Confirmed alert (both)',
      },
      alertsCause: {
        gas: 'Gas high',
        sound: 'Sound high',
        'gas+sound': 'Gas + sound agree',
      },
      alertsAction: {
        warning: 'Inspect grain surface for localized clumping, odor, or pest movement.',
        confirmed:
          'Both insect activity and spoilage gas agree. Isolate batch, aerate, and treat stock immediately.',
      },
      about: {
        overviewTitle: 'How Grain Cross-Validation Works',
        overviewText:
          'Grain spoilage often starts silently with fungal mustiness or hidden insect chewing inside the bulk. To prevent false alarms from passing outside noise or brief drafts, this unit pairs an MQ-135 gas sensor ("Nose") with an INMP441 digital microphone ("Ear"). Only when BOTH agree is a Confirmed Alert triggered.',
        sensorsTitle: 'Sensors on This Unit',
        sensorsList: [
          {
            name: 'INMP441 Digital Microphone (Ear)',
            role: 'Insect chewing & movement detection',
            meaning:
              'Measures sound in dBFS against the quiet baseline. Requires >= 3 events (+15 dB over quiet) within 10 readings.',
          },
          {
            name: 'MQ-135 Gas Sensor (Nose)',
            role: 'Fungal & musty odor detection',
            meaning:
              'Relative index vs clean air. High when >= 1.25 (hysteresis 1.15) for 3 consecutive readings.',
          },
          {
            name: 'DHT22 Sensor',
            role: 'Temperature & Relative Humidity',
            meaning:
              'Tracks heat (>= 30°C) and moisture (>= 65% RH) as informational risk flags.',
          },
          {
            name: 'HC-SR04 Ultrasonic Sensor',
            role: 'Silo / Bin Fill Level',
            meaning: 'Measures headspace distance to report grain fill percentage.',
          },
        ],
        outputsTitle: 'On-Device Outputs',
        outputsList:
          'Red and Green status LEDs, buzzer, and relay-switched aeration/ventilation fan.',
        levelsTitle: 'Alert Levels & Recommended Response',
        levels: {
          normal: 'Both gas and sound signals are quiet. Storage is stable.',
          earlyWarning:
            'Exactly one signal (either gas OR sound) is high. Sample the grain for early mold or pests.',
          confirmedAlert:
            'Both gas AND sound signals stayed high together for 10 s. Treat infestation and ventilate immediately; fan runs >= 30 s.',
        },
        limitsText:
          'Gas index and sound level are relative indicators compared with a clean-air and quiet baseline. They are not calibrated ppm or dB SPL values. Thresholds are provisional until tested on real stock.',
        flowchartTitle: 'Grain Ear + Nose Fusion Logic',
      },
      insights: {
        ruleActionsTitle: 'Rule-Based Guidance',
        normalAction:
          'Acoustic and gas baselines are quiet. Keep silo lid sealed against moisture ingress.',
        warningAction:
          'One sensor modality is elevated. Probe grain depth for hot spots, webbing, or musty pockets.',
        confirmedAction:
          'Cross-validated alert: both gas and insect acoustics confirm active infestation or fungal decay. Aerate and treat batch immediately.',
        humNote:
          'Humidity is >= 65% RH. Moist grain promotes fungal growth and insect reproduction.',
        tempNote:
          'Temperature is >= 30°C. Warm pockets indicate metabolic heating or pest clusters.',
      },
    },
  },
};

const HI: LocaleBundle = {
  appName: 'स्मार्ट हार्वेस्ट प्रोटेक्टर',
  tagline: 'अनाज और कंद भंडारण की सुरक्षा निगरानी',
  footerDisclaimer: 'प्रोटोटाइप। सापेक्ष सूचकांक, कैलिब्रेटेड माप नहीं।',
  nav: {
    live: 'लाइव',
    alerts: 'अलर्ट',
    history: 'इतिहास',
    insights: 'विश्लेषण',
    device: 'डिवाइस',
    about: 'जानकारी',
    backToHome: 'सभी इकाइयाँ',
  },
  header: {
    live: 'लाइव',
    offline: 'ऑफ़लाइन',
    demo: 'डेमो डेटा',
    mute: 'अलर्ट ध्वनि बंद करें',
    unmute: 'अलर्ट ध्वनि चालू करें',
    lightTheme: 'लाइट थीम चुनें',
    darkTheme: 'डार्क थीम चुनें',
    language: 'भाषा',
  },
  landing: {
    heroTitle: 'भंडारण निगरानी इकाई चुनें',
    heroDesc:
      'दो स्वतंत्र ESP32 हार्डवेयर मॉड्यूल अलग-अलग सेंसर, सीमा और अलर्ट इतिहास के साथ उपज की निगरानी करते हैं।',
    choosePrompt: 'लाइव रीडिंग देखने के लिए भंडारण श्रेणी चुनें',
    openMonitor: 'मॉनिटर खोलें',
    lastUpdated: 'अंतिम अपडेट',
    neverUpdated: 'अभी तक कोई रीडिंग नहीं',
    continueLast: 'पिछली देखी गई इकाई',
    isolationNote: 'प्रत्येक इकाई अलग डेटा चैनल और सेंसर सेटिंग पर चलती है।',
  },
  statusLabels: {
    NORMAL: 'सामान्य',
    EARLY_WARNING: 'प्रारंभिक चेतावनी',
    CONFIRMED_ALERT: 'पुष्ट अलर्ट',
    CALIBRATING: 'कैलिब्रेट हो रहा है',
    OFFLINE: 'ऑफ़लाइन',
  },
  live: {
    updatedAt: 'अपडेट समय',
    calibratingLeft: 'सेंसर वार्म-अप चल रहा है',
    offlineNotice:
      'डिवाइस ने 20 सेकंड से अधिक समय से डेटा नहीं भेजा है। अंतिम मान धुंधले दिखाए गए हैं।',
    noDataYet: 'इकाई से पहली रीडिंग की प्रतीक्षा है...',
    enableNotifications: 'ब्राउज़र अलर्ट चालू करें',
    notificationsEnabled: 'ब्राउज़र अलर्ट चालू',
    deviceStatusRow: 'हार्डवेयर स्थिति',
    online: 'ऑनलाइन',
    offline: 'ऑफ़लाइन',
    lastSeen: 'अंतिम संपर्क',
    fanLabel: 'पंखा',
    fanOn: 'चालू',
    fanOff: 'बंद',
    buzzerLabel: 'बज़र',
    buzzerActive: 'सक्रिय',
    buzzerQuiet: 'शांत',
    liveChartTitle: 'पिछले 2 घंटे का रुझान',
    liveChartSub: 'हर 5 मिनट की लॉग रीडिंग और लाइव मान',
    demoBanner: 'डेमो सिम्युलेटर (ब्राउज़र में स्थानीय रूप से चलता है)',
    gasTrendTitle: 'सड़न गैस रुझान',
    gasTrendCaption: 'लगातार 3 रीडिंग में गैस अधिक रहने पर अलर्ट की पुष्टि होती है',
    gasThresholdLabel: '1.25 प्रारंभिक चेतावनी',
    earNoseTitle: 'कान + नाक क्रॉस-सत्यापन',
    earLabel: 'कान (ध्वनि)',
    noseLabel: 'नाक (गैस)',
    earNoseCaption: 'दोनों संकेतों के सहमत होने पर ही अलर्ट की पुष्टि होती है',
    fusionAgreed: 'दोनों संकेत सहमत',
    fusionWaiting: 'एक संकेत या शांत',
    aboveQuiet: 'शांत स्तर से ऊपर',
    soundEvents: 'ध्वनि घटनाएँ',
    highFlag: 'उच्च',
    normalFlag: 'सामान्य',
    infoFlagTemp: 'गर्म (>30°C)',
    infoFlagHum: 'नमी (>=65%)',
  },
  metrics: {
    metric_temp: 'तापमान',
    metric_hum: 'नमी',
    metric_fill: 'भराव स्तर',
    metric_gas_index: 'गैस सूचकांक',
    metric_sound: 'ध्वनि स्तर',
    metric_fan: 'वेंटिलेशन पंखा',
    distanceUnder: 'सेंसर दूरी',
    rawAdc: 'ADC मान',
    tempTooltip: 'DHT22 द्वारा मापा गया। >= 30°C तापमान पर सूचना चिह्न दिखता है।',
    humTooltip: 'DHT22 द्वारा मापा गया। >= 65% RH नमी सड़न और फफूंद बढ़ाती है।',
    fillTooltip: 'HC-SR04 अल्ट्रासोनिक सेंसर द्वारा ढक्कन से उपज तक की दूरी।',
    gasTooltip:
      'MQ-135 रीडिंग को स्वच्छ हवा के आधार से भाग दिया गया (1.00 = स्वच्छ हवा)। सापेक्ष सूचकांक, ppm नहीं।',
    soundTooltip: 'INMP441 डिजिटल माइक्रोफोन द्वारा शांत आधार की तुलना में dBFS स्तर।',
    fanTooltip:
      'रिले-नियंत्रित पंखा। पुष्ट अलर्ट पर कम से कम 30 सेकंड के लिए स्वतः चालू होता है।',
    baselineQuiet: 'शांत आधार',
  },
  alerts: {
    title: 'अलर्ट इतिहास',
    subtitle: 'इस इकाई द्वारा दर्ज हालिया चेतावनी स्तर',
    filterAll: 'सभी',
    filterWarning: 'प्रारंभिक चेतावनी',
    filterConfirmed: 'पुष्ट अलर्ट',
    markAllRead: 'सभी को पढ़ा हुआ चिह्नित करें',
    unreadLabel: 'नया',
    emptyTitle: 'कोई अलर्ट दर्ज नहीं है',
    emptyDesc: 'इस फ़िल्टर के लिए भंडारण की स्थिति सामान्य रही है।',
    recommendedAction: 'सुझावित कार्रवाई',
  },
  history: {
    title: 'ऐतिहासिक डेटा और निर्यात',
    subtitle: '5-मिनट के अंतराल का विश्लेषण करें और CSV डाउनलोड करें',
    rangeDay: '1 दिन',
    range7d: '7 दिन',
    range30d: '30 दिन',
    rangeCustom: 'कस्टम',
    fromDate: 'प्रारंभ',
    toDate: 'अंत',
    applyRange: 'लागू करें',
    downloadCsv: 'CSV डाउनलोड करें',
    downloadAlertsCsv: 'अलर्ट CSV डाउनलोड करें',
    highestGas: 'अधिकतम गैस सूचकांक',
    avgTemp: 'औसत तापमान',
    avgHum: 'औसत नमी',
    timeInWarning: 'चेतावनी में समय',
    timeInAlert: 'पुष्ट अलर्ट में समय',
    minutesUnit: 'मिनट',
    emptyChart: 'इस अवधि में कोई रीडिंग नहीं मिली।',
    loadingHistory: 'इतिहास लोड हो रहा है...',
    seriesToggleLabel: 'दिखाए जाने वाले माप',
  },
  device: {
    title: 'डिवाइस लिंक और सेटअप',
    subtitle: 'इस ESP32 इकाई के लिए एंडपॉइंट विवरण और कनेक्शन जांच',
    connectionStatus: 'कनेक्शन स्थिति',
    restUrlLabel: 'Firebase REST एंडपॉइंट (हर ~5 सेकंड में PUT)',
    payloadLabel: 'अपेक्षित JSON पेलोड',
    curlLabel: 'curl से परीक्षण करें',
    copyBtn: 'कॉपी करें',
    copiedBtn: 'कॉपी हो गया',
    sendTestBtn: 'टेस्ट रीडिंग भेजें',
    sendingTest: 'भेजा जा रहा है...',
    testSent: 'Firebase पर टेस्ट रीडिंग भेजी गई।',
    testError: 'टेस्ट रीडिंग भेजने में त्रुटि हुई।',
    demoDisabledHint:
      'लाइव Firebase पर्यावरण चर सेट नहीं हैं। लाइव परीक्षण के लिए VITE_FIREBASE_* जोड़ें।',
    hardwareSummary: 'हार्डवेयर मॉड्यूल विवरण',
  },
  insights: {
    title: 'भंडारण विश्लेषण और पूर्वानुमान',
    subtitle: 'सांख्यिकीय रुझान अनुमान और नियम-आधारित मार्गदर्शन',
    forecastTitle: 'गैस सूचकांक रैखिक रुझान अनुमान',
    forecastDisclaimer:
      'पिछली 30–60 गैस रीडिंग पर आधारित सांख्यिकीय रैखिक अनुमान। यह जैविक गारंटी नहीं है।',
    etaLabel: 'प्रारंभिक चेतावनी (1.25) तक अनुमानित समय',
    etaAlreadyHigh: 'पहले से ही प्रारंभिक चेतावनी स्तर (1.25) या उससे ऊपर है',
    etaStable: 'स्थिर या घटता हुआ रुझान (सीमा के करीब नहीं)',
    etaMinutes: 'मिनट (सांख्यिकीय अनुमान)',
    etaHours: 'घंटे (सांख्यिकीय अनुमान)',
    slopeLabel: 'वर्तमान ढलान',
    actualSeries: 'दर्ज गैस सूचकांक',
    forecastSeries: 'रैखिक अनुमान',
    thresholdSeries: '1.25 प्रारंभिक चेतावनी',
    aiAdvisorTitle: 'भंडारण सलाह नोट',
    aiAdvisorDesc: 'केवल इस इकाई के वर्तमान आंकड़ों के आधार पर सरल सलाह प्राप्त करें।',
    aiAdvisorBtn: 'सलाह प्राप्त करें',
    aiAdvisorLoading: 'डेटा का विश्लेषण हो रहा है...',
    aiDisclaimer: 'केवल सलाह के लिए — उपचार से पहले उपज की भौतिक जांच अवश्य करें।',
    aiError: 'सलाह सेवा अस्थायी रूप से उपलब्ध नहीं है।',
  },
  common: {
    loading: 'लोड हो रहा है...',
    errorTitle: 'इकाई डेटा लोड नहीं हो सका',
    retry: 'पुनः प्रयास करें',
    sec: 'से',
    ago: 'पहले',
    justNow: 'अभी',
  },
  sections: {
    onion_potato: {
      name: 'प्याज और आलू',
      shortName: 'प्याज + आलू',
      subtitle: 'गैस आधारित सड़न निगरानी इकाई',
      methodTag: 'गैस + जलवायु सेंसर',
      statusMessages: {
        normal: 'भंडारण की स्थिति ठीक दिख रही है',
        earlyWarning: 'सड़न की गंध बढ़ रही है। स्टॉक की जांच करें और हवा चलाएं।',
        confirmedAlert:
          'सड़न की पुष्टि हुई है। खराब प्याज या आलू हटाएं और तुरंत वेंटिलेशन चलाएं।',
        calibrating: 'गैस सेंसर वार्म-अप हो रहा है। लाइव स्थिति जल्द दिखेगी।',
        offline: 'प्याज और आलू इकाई ऑफ़लाइन है।',
      },
      scenariosTitle: 'प्याज और आलू डेमो परिदृश्य',
      scenarios: {
        normal: 'सामान्य',
        humidity: 'नमी बढ़ रही है',
        gas: 'गैस बढ़ रही है',
        confirmed: 'पुष्ट सड़न',
      },
      alertsCause: {
        gas: 'गैस स्तर अधिक',
      },
      alertsAction: {
        warning: 'ऊपरी बोरों में नमी जांचें और हवा के लिए वेंट खोलें।',
        confirmed:
          'सड़े हुए कंद तुरंत अलग करें और वेंटिलेशन पंखा चालू रखें।',
      },
      about: {
        overviewTitle: 'प्याज और आलू निगरानी कैसे काम करती है',
        overviewText:
          'भंडारित प्याज और आलू में सड़न या अंकुरण शुरू होने पर वाष्पशील गैसें निकलती हैं। यह इकाई तापमान, नमी और भराव स्तर के साथ गैस के स्तर पर नज़र रखती है और सड़न की पुष्टि होने पर वेंटिलेशन पंखा स्वतः चालू करती है।',
        sensorsTitle: 'इस इकाई के सेंसर',
        sensorsList: [
          {
            name: 'MQ-135 गैस सेंसर',
            role: 'सड़न की गंध का पता लगाना',
            meaning:
              'स्वच्छ हवा के आधार से तुलना करता है। >= 1.25 मान बढ़ती सड़न गंध दर्शाता है।',
          },
          {
            name: 'DHT22 सेंसर',
            role: 'तापमान और सापेक्ष नमी',
            meaning:
              'गर्मी (>= 30°C) और नमी (>= 65% RH) को सूचना चिह्न के रूप में दिखाता है।',
          },
          {
            name: 'HC-SR04 अल्ट्रासोनिक सेंसर',
            role: 'भंडार भराव स्तर',
            meaning: 'ढक्कन से उपज की सतह की दूरी मापकर भराव प्रतिशत बताता है।',
          },
        ],
        outputsTitle: 'डिवाइस आउटपुट',
        outputsList: 'लाल और हरी LED लाइट, स्थानीय बज़र और रिले-नियंत्रित वेंटिलेशन पंखा।',
        levelsTitle: 'अलर्ट स्तर और आवश्यक कदम',
        levels: {
          normal: 'गैस सूचकांक 1.25 से नीचे है। नियमित हवा की जांच जारी रखें।',
          earlyWarning:
            'गैस सूचकांक >= 1.25 पहुंचा (1.15 से नीचे आने तक सक्रिय)। स्टॉक जांचें और हवा बढ़ाएं।',
          confirmedAlert:
            'लगातार 3 रीडिंग में गैस >= 1.25 रही। खराब स्टॉक तुरंत हटाएं; पंखा कम से कम 30 सेकंड चलता है।',
        },
        limitsText:
          'गैस सूचकांक स्वच्छ हवा के आधार की तुलना में एक सापेक्ष संकेतक है। यह कैलिब्रेटेड ppm मान नहीं है। वास्तविक स्टॉक पर परीक्षण तक सीमाएं अस्थायी हैं।',
        flowchartTitle: 'प्याज और आलू निर्णय तर्क',
      },
      insights: {
        ruleActionsTitle: 'नियम-आधारित मार्गदर्शन',
        normalAction:
          'गैस और मौसम सामान्य सीमा में हैं। हवा के मार्ग खुले रखें और साप्ताहिक जांच करें।',
        warningAction:
          'गैस सूचकांक बढ़ा हुआ है। निचली परतों में नमी या अंकुरण जांचें और क्रॉस-वेंटिलेशन चालू करें।',
        confirmedAction:
          'लगातार 3 रीडिंग में उच्च गैस की पुष्टि हुई है। संक्रमण रोकने के लिए सड़ते हुए प्याज या आलू तुरंत हटाएं।',
        humNote: 'नमी >= 65% RH है। अधिक नमी कंदों में सड़न तेज करती है; सूखी हवा बढ़ाएं।',
        tempNote: 'तापमान >= 30°C है। छायादार ठंडी हवा अंकुरण और सड़न को कम करती है।',
      },
    },
    grain: {
      name: 'अनाज भंडारण',
      shortName: 'अनाज',
      subtitle: 'ध्वनि + गैस क्रॉस-सत्यापन इकाई',
      methodTag: 'ध्वनि + गैस संलयन',
      statusMessages: {
        normal: 'कीड़ों या सड़न का कोई संकेत नहीं',
        earlyWarning: 'एक चेतावनी संकेत मिला है। अनाज की जांच करें।',
        confirmedAlert:
          'कीड़े और सड़न गैस एक साथ मिले हैं। प्रभावित अनाज की तुरंत जांच और उपचार करें।',
        calibrating: 'सेंसर वार्म-अप हो रहे हैं। लाइव स्थिति जल्द दिखेगी।',
        offline: 'अनाज इकाई ऑफ़लाइन है।',
      },
      scenariosTitle: 'अनाज डेमो परिदृश्य',
      scenarios: {
        normal: 'सामान्य',
        humidity: 'नमी बढ़ रही है',
        gas: 'गैस बढ़ रही है (फफूंद)',
        sound: 'कीड़ों की आवाज',
        confirmed: 'पुष्ट अलर्ट (दोनों)',
      },
      alertsCause: {
        gas: 'गैस अधिक',
        sound: 'ध्वनि अधिक',
        'gas+sound': 'गैस + ध्वनि दोनों सहमत',
      },
      alertsAction: {
        warning: 'अनाज की सतह पर गांठें, दुर्गंध या कीट गतिविधि की जांच करें।',
        confirmed:
          'कीट गतिविधि और सड़न गैस दोनों सहमत हैं। बैच को अलग करें, हवा दें और तुरंत उपचार करें।',
      },
      about: {
        overviewTitle: 'अनाज क्रॉस-सत्यापन कैसे काम करता है',
        overviewText:
          'अनाज में खराबी अक्सर फफूंद की गंध या भीतर छिपे कीड़ों के चबाने से शुरू होती है। बाहरी शोर से गलत अलर्ट रोकने के लिए यह इकाई MQ-135 गैस सेंसर ("नाक") और INMP441 डिजिटल माइक्रोफोन ("कान") को जोड़ती है। दोनों के सहमत होने पर ही पुष्ट अलर्ट जारी होता है।',
        sensorsTitle: 'इस इकाई के सेंसर',
        sensorsList: [
          {
            name: 'INMP441 डिजिटल माइक्रोफोन (कान)',
            role: 'कीड़ों की हलचल और चबाने की ध्वनि',
            meaning:
              'शांत आधार की तुलना में dBFS स्तर मापता है। 10 रीडिंग में >= 3 घटनाएं (+15 dB) आवश्यक हैं।',
          },
          {
            name: 'MQ-135 गैस सेंसर (नाक)',
            role: 'फफूंद और सीलन की गंध',
            meaning:
              'स्वच्छ हवा की तुलना में सापेक्ष सूचकांक। लगातार 3 रीडिंग में >= 1.25 पर उच्च।',
          },
          {
            name: 'DHT22 सेंसर',
            role: 'तापमान और सापेक्ष नमी',
            meaning: 'गर्मी (>= 30°C) और नमी (>= 65% RH) जोखिम चिह्न के रूप में दिखाता है।',
          },
          {
            name: 'HC-SR04 अल्ट्रासोनिक सेंसर',
            role: 'साइलो / बिन भराव स्तर',
            meaning: 'अनाज के भराव प्रतिशत के लिए ऊपरी खाली दूरी मापता है।',
          },
        ],
        outputsTitle: 'डिवाइस आउटपुट',
        outputsList: 'लाल और हरी LED लाइट, बज़र और रिले-नियंत्रित वेंटिलेशन पंखा।',
        levelsTitle: 'अलर्ट स्तर और आवश्यक कदम',
        levels: {
          normal: 'गैस और ध्वनि दोनों शांत हैं। भंडारण सुरक्षित है।',
          earlyWarning:
            'केवल एक संकेत (गैस या ध्वनि) उच्च है। प्रारंभिक फफूंद या कीटों के लिए नमूना जांचें।',
          confirmedAlert:
            'गैस और ध्वनि दोनों 10 सेकंड तक एक साथ उच्च रहे। तुरंत उपचार और वेंटिलेशन करें; पंखा >= 30 सेकंड चलता है।',
        },
        limitsText:
          'गैस सूचकांक और ध्वनि स्तर स्वच्छ हवा और शांत आधार की तुलना में सापेक्ष संकेतक हैं। ये कैलिब्रेटेड ppm या dB SPL मान नहीं हैं। वास्तविक स्टॉक पर परीक्षण तक सीमाएं अस्थायी हैं।',
        flowchartTitle: 'अनाज कान + नाक संलयन तर्क',
      },
      insights: {
        ruleActionsTitle: 'नियम-आधारित मार्गदर्शन',
        normalAction:
          'ध्वनि और गैस आधार शांत हैं। नमी रोकने के लिए साइलो का ढक्कन ठीक से बंद रखें।',
        warningAction:
          'एक सेंसर संकेत बढ़ा हुआ है। अनाज की गहराई में गर्मी, जाले या फफूंद की जांच करें।',
        confirmedAction:
          'क्रॉस-सत्यापित अलर्ट: गैस और कीट ध्वनि दोनों सक्रिय खराबी की पुष्टि करते हैं। तुरंत हवा चलाएं और उपचार करें।',
        humNote: 'नमी >= 65% RH है। नम अनाज में फफूंद और कीड़े तेजी से बढ़ते हैं।',
        tempNote: 'तापमान >= 30°C है। गर्म हिस्से सक्रिय कीट समूहों का संकेत हो सकते हैं।',
      },
    },
  },
};

const MR: LocaleBundle = {
  appName: 'स्मार्ट हार्वेस्ट प्रोटेक्टर',
  tagline: 'धान्य आणि कांदा-बटाटा साठवणूक देखरेख',
  footerDisclaimer: 'प्रोटोटाइप. सापेक्ष निर्देशांक, कॅलिब्रेट केलेले मापन नाही.',
  nav: {
    live: 'थेट',
    alerts: 'इशारे',
    history: 'इतिहास',
    insights: 'विश्लेषण',
    device: 'डिव्हाइस',
    about: 'माहिती',
    backToHome: 'सर्व युनिट्स',
  },
  header: {
    live: 'थेट',
    offline: 'ऑफलाइन',
    demo: 'डेमो डेटा',
    mute: 'इशारा आवाज बंद करा',
    unmute: 'इशारा आवाज सुरू करा',
    lightTheme: 'लाइट थीम निवडा',
    darkTheme: 'डार्क थीम निवडा',
    language: 'भाषा',
  },
  landing: {
    heroTitle: 'साठवणूक देखरेख युनिट निवडा',
    heroDesc:
      'दोन स्वतंत्र ESP32 हार्डवेअर मॉड्यूल्स वेगळ्या सेन्सर्स, मर्यादा आणि अलर्ट इतिहासासह साठवलेल्या मालाची तपासणी करतात.',
    choosePrompt: 'थेट रीडिंग पाहण्यासाठी साठवणूक प्रकार निवडा',
    openMonitor: 'मॉनिटर उघडा',
    lastUpdated: 'शेवटचे अपडेट',
    neverUpdated: 'अद्याप रीडिंग नाही',
    continueLast: 'शेवटचे पाहिलेले युनिट',
    isolationNote: 'प्रत्येक युनिट स्वतंत्र डेटा चॅनेल आणि सेन्सर रचनेवर चालते.',
  },
  statusLabels: {
    NORMAL: 'सामान्य',
    EARLY_WARNING: 'प्राथमिक इशारा',
    CONFIRMED_ALERT: 'निश्चित इशारा',
    CALIBRATING: 'कॅलिब्रेट होत आहे',
    OFFLINE: 'ऑफलाइन',
  },
  live: {
    updatedAt: 'अपडेट वेळ',
    calibratingLeft: 'सेन्सर वॉर्म-अप सुरू आहे',
    offlineNotice:
      'डिव्हाइसने 20 सेकंदांपेक्षा जास्त वेळ डेटा पाठवलेला नाही. मागील मूल्ये फिकट दाखवली आहेत.',
    noDataYet: 'युनिटकडून पहिल्या रीडिंगची प्रतीक्षा आहे...',
    enableNotifications: 'ब्राउझर सूचना सुरू करा',
    notificationsEnabled: 'ब्राउझर सूचना सुरू',
    deviceStatusRow: 'हार्डवेअर स्थिती',
    online: 'ऑनलाइन',
    offline: 'ऑफलाइन',
    lastSeen: 'शेवटचा संपर्क',
    fanLabel: 'पंखा',
    fanOn: 'सुरू',
    fanOff: 'बंद',
    buzzerLabel: 'बझर',
    buzzerActive: 'सक्रिय',
    buzzerQuiet: 'शांत',
    liveChartTitle: 'मागील 2 तासांचा कल',
    liveChartSub: 'दर 5 मिनिटांची नोंद आणि थेट रीडिंग',
    demoBanner: 'डेमो सिम्युलेटर (ब्राउझरमध्ये स्थानिक पातळीवर चालते)',
    gasTrendTitle: 'सडणे वायू कल',
    gasTrendCaption: 'सलग 3 रीडिंगमध्ये वायू जास्त राहिल्यास निश्चित इशारा मिळतो',
    gasThresholdLabel: '1.25 प्राथमिक इशारा',
    earNoseTitle: 'कान + नाक क्रॉस-पडताळणी',
    earLabel: 'कान (ध्वनी)',
    noseLabel: 'नाक (वायू)',
    earNoseCaption: 'दोन्ही संकेत सहमत झाल्यावरच निश्चित इशारा मिळतो',
    fusionAgreed: 'दोन्ही संकेत सहमत',
    fusionWaiting: 'एक संकेत किंवा शांत',
    aboveQuiet: 'शांत पातळीपेक्षा जास्त',
    soundEvents: 'ध्वनी घटना',
    highFlag: 'जास्त',
    normalFlag: 'सामान्य',
    infoFlagTemp: 'उष्ण (>30°C)',
    infoFlagHum: 'आर्द्र (>=65%)',
  },
  metrics: {
    metric_temp: 'तापमान',
    metric_hum: 'आर्द्रता',
    metric_fill: 'भरण्याची पातळी',
    metric_gas_index: 'वायू निर्देशांक',
    metric_sound: 'ध्वनी पातळी',
    metric_fan: 'हवा खेळवणारा पंखा',
    distanceUnder: 'सेन्सर अंतर',
    rawAdc: 'ADC मान',
    tempTooltip: 'DHT22 द्वारे मोजलेले. >= 30°C तापमान माहिती चिन्हासह दिसते.',
    humTooltip: 'DHT22 द्वारे मोजलेले. >= 65% RH आर्द्रतेमुळे बुरशी व सडणे वाढते.',
    fillTooltip: 'HC-SR04 अल्ट्रासोनिक सेन्सरद्वारे झाकणापासून मालापर्यंतचे अंतर.',
    gasTooltip:
      'MQ-135 रीडिंगला स्वच्छ हवेच्या पातळीने भागले आहे (1.00 = स्वच्छ हवा). सापेक्ष निर्देशांक, ppm नाही.',
    soundTooltip: 'INMP441 डिजिटल मायक्रोफोनद्वारे शांत पातळीच्या तुलनेत dBFS मापन.',
    fanTooltip:
      'रिले-नियंत्रित पंखा. निश्चित इशाऱ्यावर किमान 30 सेकंदांसाठी आपोआप सुरू होतो.',
    baselineQuiet: 'शांत पातळी',
  },
  alerts: {
    title: 'इशारा इतिहास',
    subtitle: 'या युनिटने नोंदवलेले मागील धोक्याचे टप्पे',
    filterAll: 'सर्व',
    filterWarning: 'प्राथमिक इशारा',
    filterConfirmed: 'निश्चित इशारा',
    markAllRead: 'सर्व वाचलेले म्हणून चिन्हांकित करा',
    unreadLabel: 'नवीन',
    emptyTitle: 'कोणतेही इशारे नोंदवलेले नाहीत',
    emptyDesc: 'या फिल्टरसाठी साठवणूक स्थिती सामान्य राहिली आहे.',
    recommendedAction: 'शिफारस केलेली कृती',
  },
  history: {
    title: 'मागील डेटा आणि निर्यात',
    subtitle: '5-मिनिटांच्या नोंदी तपासा आणि CSV फाइल डाउनलोड करा',
    rangeDay: '1 दिवस',
    range7d: '7 दिवस',
    range30d: '30 दिवस',
    rangeCustom: 'निवडक',
    fromDate: 'पासून',
    toDate: 'पर्यंत',
    applyRange: 'लागू करा',
    downloadCsv: 'CSV डाउनलोड करा',
    downloadAlertsCsv: 'इशारे CSV डाउनलोड करा',
    highestGas: 'सर्वोच्च वायू निर्देशांक',
    avgTemp: 'सरासरी तापमान',
    avgHum: 'सरासरी आर्द्रता',
    timeInWarning: 'प्राथमिक इशाऱ्यातील वेळ',
    timeInAlert: 'निश्चित इशाऱ्यातील वेळ',
    minutesUnit: 'मिनिटे',
    emptyChart: 'या कालावधीत कोणत्याही नोंदी आढळल्या नाहीत.',
    loadingHistory: 'इतिहास लोड होत आहे...',
    seriesToggleLabel: 'दिसणारे घटक',
  },
  device: {
    title: 'डिव्हाइस जोडणी व सेटअप',
    subtitle: 'या ESP32 युनिटसाठी एंडपॉइंट तपशील आणि जोडणी तपासणी',
    connectionStatus: 'जोडणी स्थिती',
    restUrlLabel: 'Firebase REST एंडपॉइंट (दर ~5 सेकंदांनी PUT)',
    payloadLabel: 'अपेक्षित JSON डेटा',
    curlLabel: 'curl ने तपासा',
    copyBtn: 'कॉपी करा',
    copiedBtn: 'कॉपी झाले',
    sendTestBtn: 'चाचणी रीडिंग पाठवा',
    sendingTest: 'पाठवत आहे...',
    testSent: 'Firebase वर चाचणी रीडिंग पाठवली.',
    testError: 'चाचणी रीडिंग पाठवण्यात अडचण आली.',
    demoDisabledHint:
      'थेट Firebase व्हेरिएबल्स सेट केलेले नाहीत. थेट चाचणीसाठी VITE_FIREBASE_* जोडा.',
    hardwareSummary: 'हार्डवेअर मॉड्यूल तपशील',
  },
  insights: {
    title: 'साठवणूक विश्लेषण व अंदाज',
    subtitle: 'सांख्यिकीय कल अंदाज आणि नियमांवर आधारित मार्गदर्शन',
    forecastTitle: 'वायू निर्देशांक रेषीय कल अंदाज',
    forecastDisclaimer:
      'मागील 30–60 वायू रीडिंगवर आधारित सांख्यिकीय रेषीय अंदाज. ही जैविक हमी नाही.',
    etaLabel: 'प्राथमिक इशाऱ्यापर्यंत (1.25) अंदाजे वेळ',
    etaAlreadyHigh: 'आधीच प्राथमिक इशारा पातळीवर (1.25) किंवा वर आहे',
    etaStable: 'स्थिर किंवा घटणारा कल (मर्यादेकडे जात नाही)',
    etaMinutes: 'मिनिटे (सांख्यिकीय अंदाज)',
    etaHours: 'तास (सांख्यिकीय अंदाज)',
    slopeLabel: 'सध्याचा कल',
    actualSeries: 'नोंदलेला वायू निर्देशांक',
    forecastSeries: 'रेषीय अंदाज',
    thresholdSeries: '1.25 प्राथमिक इशारा',
    aiAdvisorTitle: 'साठवणूक सल्ला नोंद',
    aiAdvisorDesc: 'फक्त या युनिटच्या सध्याच्या आकडेवारीवर आधारित सोपा सल्ला मिळवा.',
    aiAdvisorBtn: 'सल्ला मिळवा',
    aiAdvisorLoading: 'डेटाचे विश्लेषण सुरू आहे...',
    aiDisclaimer: 'फक्त मार्गदर्शनासाठी — उपाययोजनेपूर्वी मालाची प्रत्यक्ष तपासणी करा.',
    aiError: 'सल्ला सेवा तात्पुरती उपलब्ध नाही.',
  },
  common: {
    loading: 'लोड होत आहे...',
    errorTitle: 'युनिट डेटा लोड होऊ शकला नाही',
    retry: 'पुन्हा प्रयत्न करा',
    sec: 'से',
    ago: 'पूर्वी',
    justNow: 'आत्ताच',
  },
  sections: {
    onion_potato: {
      name: 'कांदा आणि बटाटा',
      shortName: 'कांदा + बटाटा',
      subtitle: 'वायू आधारित सडणे देखरेख युनिट',
      methodTag: 'वायू + हवामान सेन्सर',
      statusMessages: {
        normal: 'साठवणूक स्थिती चांगली दिसत आहे',
        earlyWarning: 'सडण्याचा वास वाढत आहे. मालाची तपासणी करा आणि हवा खेळती ठेवा.',
        confirmedAlert:
          'सडणे आढळले आहे. खराब कांदा किंवा बटाटा तात्काळ काढा आणि पंखा सुरू ठेवा.',
        calibrating: 'वायू सेन्सर गरम होत आहे. थेट स्थिती लवकरच दिसेल.',
        offline: 'कांदा व बटाटा युनिट ऑफलाइन आहे.',
      },
      scenariosTitle: 'कांदा आणि बटाटा डेमो परिस्थिती',
      scenarios: {
        normal: 'सामान्य',
        humidity: 'आर्द्रता वाढत आहे',
        gas: 'वायू वाढत आहे',
        confirmed: 'निश्चित सडणे',
      },
      alertsCause: {
        gas: 'वायू पातळी जास्त',
      },
      alertsAction: {
        warning: 'वरच्या थरातील ओलावा तपासा आणि हवा खेळती राहण्यासाठी झडपा उघडा.',
        confirmed:
          'सडलेले कांदे किंवा बटाटे तात्काळ बाजूला करा आणि हवा खेळवणारा पंखा सुरू ठेवा.',
      },
      about: {
        overviewTitle: 'कांदा आणि बटाटा देखरेख कशी चालते',
        overviewText:
          'साठवलेल्या कांद्यामध्ये किंवा बटाट्यामध्ये सडणे किंवा कोंब फुटणे सुरू झाल्यावर विशिष्ट वायू बाहेर पडतात. हे युनिट तापमान, आर्द्रता आणि भरण्याच्या पातळीसह वायूच्या पातळीवर लक्ष ठेवते आणि सडण्याची खात्री झाल्यावर पंखा आपोआप सुरू करते.',
        sensorsTitle: 'या युनिटवरील सेन्सर्स',
        sensorsList: [
          {
            name: 'MQ-135 वायू सेन्सर',
            role: 'सडण्याचा वास ओळखणे',
            meaning:
              'स्वच्छ हवेच्या तुलनेत रीडिंग मोजते. >= 1.25 मूल्य वाढता सडण्याचा वास दर्शवते.',
          },
          {
            name: 'DHT22 सेन्सर',
            role: 'तापमान आणि सापेक्ष आर्द्रता',
            meaning:
              'उष्णता (>= 30°C) आणि ओलावा (>= 65% RH) माहिती चिन्ह म्हणून दाखवते.',
          },
          {
            name: 'HC-SR04 अल्ट्रासोनिक सेन्सर',
            role: 'साठा भरण्याची पातळी',
            meaning: 'झाकणापासून मालापर्यंतचे अंतर मोजून भरण्याची टक्केवारी सांगते.',
          },
        ],
        outputsTitle: 'डिव्हाइस आउटपुट',
        outputsList: 'लाल आणि हिरवे LED दिवे, स्थानिक बझर आणि रिले-नियंत्रित पंखा.',
        levelsTitle: 'इशारा टप्पे आणि उपाययोजना',
        levels: {
          normal: 'वायू निर्देशांक 1.25 खाली आहे. नियमित हवा तपासणी सुरू ठेवा.',
          earlyWarning:
            'वायू निर्देशांक >= 1.25 वर गेला (1.15 खाली येईपर्यंत सक्रिय). माल तपासा आणि हवा वाढवा.',
          confirmedAlert:
            'सलग 3 रीडिंगमध्ये वायू >= 1.25 राहिला. खराब माल ताबडतोब काढा; पंखा किमान 30 सेकंद चालतो.',
        },
        limitsText:
          'वायू निर्देशांक हा स्वच्छ हवेच्या तुलनेत सापेक्ष दर्शक आहे. हे कॅलिब्रेट केलेले ppm मूल्य नाही. प्रत्यक्ष मालावर तपासणी होईपर्यंत मर्यादा तात्पुरत्या आहेत.',
        flowchartTitle: 'कांदा व बटाटा निर्णय प्रणाली',
      },
      insights: {
        ruleActionsTitle: 'नियमांवर आधारित मार्गदर्शन',
        normalAction:
          'वायू आणि हवामान सामान्य मर्यादेत आहेत. हवेचे मार्ग मोकळे ठेवा आणि साप्ताहिक पाहणी करा.',
        warningAction:
          'वायू निर्देशांक वाढला आहे. खालच्या थरात ओलावा किंवा कोंब तपासा आणि क्रॉस-व्हेंटिलेशन सुरू करा.',
        confirmedAction:
          'सलग 3 नोंदींमध्ये जास्त वायू आढळला आहे. सडणे पसरू नये म्हणून खराब कांदे-बटाटे लगेच वेगळे करा.',
        humNote: 'आर्द्रता >= 65% RH आहे. जास्त ओलाव्यामुळे सडणे वेगाने होते; कोरडी हवा वाढवा.',
        tempNote: 'तापमान >= 30°C आहे. सावलीतील थंड हवा कोंब आणि सडणे कमी करते.',
      },
    },
    grain: {
      name: 'धान्य साठवणूक',
      shortName: 'धान्य',
      subtitle: 'ध्वनी + वायू क्रॉस-पडताळणी युनिट',
      methodTag: 'ध्वनी + वायू संयोग',
      statusMessages: {
        normal: 'कीटक किंवा सडण्याची कोणतीही चिन्हे नाहीत',
        earlyWarning: 'एक धोक्याचा संकेत मिळाला आहे. धान्याची तपासणी करा.',
        confirmedAlert:
          'कीटक आणि सडण्याचा वायू दोन्ही एकत्र आढळले आहेत. प्रभावित धान्याची तात्काळ तपासणी व उपचार करा.',
        calibrating: 'सेन्सर वॉर्म-अप होत आहेत. थेट स्थिती लवकरच दिसेल.',
        offline: 'धान्य युनिट ऑफलाइन आहे.',
      },
      scenariosTitle: 'धान्य डेमो परिस्थिती',
      scenarios: {
        normal: 'सामान्य',
        humidity: 'आर्द्रता वाढत आहे',
        gas: 'वायू वाढत आहे (बुरशी)',
        sound: 'कीटकांचा आवाज',
        confirmed: 'निश्चित इशारा (दोन्ही)',
      },
      alertsCause: {
        gas: 'वायू जास्त',
        sound: 'ध्वनी जास्त',
        'gas+sound': 'वायू + ध्वनी दोन्ही सहमत',
      },
      alertsAction: {
        warning: 'धान्याच्या पृष्ठभागावर गुठळ्या, कुबट वास किंवा कीटक हालचाल तपासा.',
        confirmed:
          'कीटक हालचाल आणि सडण्याचा वायू दोन्ही सहमत आहेत. साठा वेगळा करा, हवा द्या आणि उपचार करा.',
      },
      about: {
        overviewTitle: 'धान्य क्रॉस-पडताळणी कशी काम करते',
        overviewText:
          'धान्यातील बिघाड अनेकदा आतील बुरशीच्या वासाने किंवा लपलेल्या कीटकांच्या कुरतडण्याने सुरू होतो. बाहेरील आवाजामुळे खोटे इशारे टाळण्यासाठी हे युनिट MQ-135 वायू सेन्सर ("नाक") आणि INMP441 डिजिटल मायक्रोफोन ("कान") एकत्र वापरते. दोन्ही सहमत झाल्यावरच निश्चित इशारा दिला जातो.',
        sensorsTitle: 'या युनिटवरील सेन्सर्स',
        sensorsList: [
          {
            name: 'INMP441 डिजिटल मायक्रोफोन (कान)',
            role: 'कीटकांची हालचाल व कुरतडण्याचा आवाज',
            meaning:
              'शांत पातळीच्या तुलनेत dBFS मोजते. 10 रीडिंगमध्ये >= 3 घटना (+15 dB) आवश्यक आहेत.',
          },
          {
            name: 'MQ-135 वायू सेन्सर (नाक)',
            role: 'बुरशी व कुबट वास ओळखणे',
            meaning:
              'स्वच्छ हवेच्या तुलनेत सापेक्ष निर्देशांक. सलग 3 रीडिंगमध्ये >= 1.25 वर जास्त.',
          },
          {
            name: 'DHT22 सेन्सर',
            role: 'तापमान आणि सापेक्ष आर्द्रता',
            meaning: 'उष्णता (>= 30°C) आणि ओलावा (>= 65% RH) धोक्याचे चिन्ह म्हणून दाखवते.',
          },
          {
            name: 'HC-SR04 अल्ट्रासोनिक सेन्सर',
            role: 'सायलो / बिन भरण्याची पातळी',
            meaning: 'धान्य भरण्याची टक्केवारी मोजण्यासाठी वरील मोकळे अंतर मोजते.',
          },
        ],
        outputsTitle: 'डिव्हाइस आउटपुट',
        outputsList: 'लाल आणि हिरवे LED दिवे, बझर आणि रिले-नियंत्रित पंखा.',
        levelsTitle: 'इशारा टप्पे आणि उपाययोजना',
        levels: {
          normal: 'वायू आणि ध्वनी दोन्ही शांत आहेत. साठवणूक सुरक्षित आहे.',
          earlyWarning:
            'फक्त एकच संकेत (वायू किंवा ध्वनी) जास्त आहे. सुरुवातीची बुरशी किंवा कीड तपासण्यासाठी नमुना पहा.',
          confirmedAlert:
            'वायू आणि ध्वनी दोन्ही 10 सेकंद एकत्र जास्त राहिले. तात्काळ उपचार व हवा द्या; पंखा >= 30 सेकंद चालतो.',
        },
        limitsText:
          'वायू निर्देशांक आणि ध्वनी पातळी हे स्वच्छ हवा व शांत पातळीच्या तुलनेत सापेक्ष निर्देशक आहेत. ही कॅलिब्रेट केलेली ppm किंवा dB SPL मूल्ये नाहीत. प्रत्यक्ष मालावर तपासणी होईपर्यंत मर्यादा तात्पुरत्या आहेत.',
        flowchartTitle: 'धान्य कान + नाक संयोग प्रणाली',
      },
      insights: {
        ruleActionsTitle: 'नियमांवर आधारित मार्गदर्शन',
        normalAction:
          'ध्वनी आणि वायू पातळी शांत आहेत. ओलावा टाळण्यासाठी साठवणूक झाकण घट्ट बंद ठेवा.',
        warningAction:
          'एक सेन्सर संकेत वाढला आहे. धान्याच्या खोलीत उष्ण भाग, जाळी किंवा कुबट वास तपासा.',
        confirmedAction:
          'क्रॉस-पडताळणी केलेला इशारा: वायू आणि कीटक ध्वनी दोन्ही सक्रिय बिघाड दर्शवतात. तात्काळ हवा खेळती करा व उपचार करा.',
        humNote: 'आर्द्रता >= 65% RH आहे. ओलसर धान्यात बुरशी व कीड वेगाने वाढते.',
        tempNote: 'तापमान >= 30°C आहे. उबदार भाग कीटकांचे थवे दर्शवू शकतात.',
      },
    },
  },
};

export const I18N: Record<LanguageCode, LocaleBundle> = {
  en: EN,
  hi: HI,
  mr: MR,
};
