import { EngineTelemetry, SubsystemHealth } from '@/lib/types';

export type TwinPartId =
  | 'combustion'
  | 'fuel_system'
  | 'lubrication'
  | 'cooling'
  | 'exhaust'
  | 'crankshaft'
  | 'propeller'
  | 'electrical'
  | 'sensors';

export interface TwinPartDefinition {
  id: TwinPartId;
  name: string;
  shortLabel: string;
  category: string;
  telemetryChannels: string[];
  inspectionGuide: string;
  educationalNote: string;
  sensorLocation: string;
}

export const TWIN_PARTS: TwinPartDefinition[] = [
  {
    id: 'combustion',
    name: 'Cylinders 1–4 & Combustion Chambers',
    shortLabel: 'Cylinders 1–4',
    category: 'Thermal & Power Generation',
    telemetryChannels: ['cht_1..4', 'egt_1..4', 'efficiency'],
    inspectionGuide:
      'Compare EGT and CHT balance across opposed cylinders; inspect spark plugs and compression.',
    educationalNote:
      'Representational horizontally opposed 4-cylinder geometry; does not model internal flame-front CFD.',
    sensorLocation: 'Cylinder head bosses (CHT) & exhaust port runners (Type-K EGT)',
  },
  {
    id: 'fuel_system',
    name: 'Fuel Rail & Injector Assembly (Cyl 3 Focus)',
    shortLabel: 'Fuel Injection',
    category: 'Metering & Delivery',
    telemetryChannels: ['fuel_flow', 'fuel_level', 'injection_timing'],
    inspectionGuide:
      'Verify common-rail flow uniformity and inspect Cylinder 3 nozzle for carbon restriction.',
    educationalNote:
      'Generic common-rail metering representation linked to synthetic fuel flow and EGT spread.',
    sensorLocation: 'Upper fuel distribution manifold & ECU pulse-width timing channel',
  },
  {
    id: 'lubrication',
    name: 'Sump & Hydrodynamic Lubrication Circuit',
    shortLabel: 'Lubrication',
    category: 'Friction & Oil Gallery',
    telemetryChannels: ['oil_pressure', 'oil_temperature'],
    inspectionGuide:
      'Check oil gallery pressure (2.2–5.5 bar nominal), sump temperature, and filter screen debris.',
    educationalNote:
      'Simplified lower-crankcase oil gallery model linked to synthetic viscosity and pressure.',
    sensorLocation: 'Main oil gallery piezoresistive transducer & sump RTD probe',
  },
  {
    id: 'cooling',
    name: 'Liquid Cooling Jacket & Radiator',
    shortLabel: 'Thermal Cooling',
    category: 'Heat Rejection',
    telemetryChannels: ['cht_avg', 'ambient_temperature'],
    inspectionGuide:
      'Inspect coolant jacket flow, radiator core airflow, and ram-air heat dissipation.',
    educationalNote:
      'Educational thermal sink representation; coolant mass-flow meter is not modeled.',
    sensorLocation: 'Cylinder head coolant outlet & ambient air temperature probe',
  },
  {
    id: 'exhaust',
    name: 'Exhaust Headers & Turbocharger Volute',
    shortLabel: 'Turbo & Exhaust',
    category: 'Gas Dynamics & Boost',
    telemetryChannels: ['egt_avg', 'manifold_pressure'],
    inspectionGuide:
      'Inspect wastegate linkage, turbo compressor clearance, and exhaust manifold thermal stress.',
    educationalNote:
      'Generic rear-mounted turbocharger and twin-branch exhaust collector geometry.',
    sensorLocation: 'Collector manifold pressure (MAP) sensor & turbine-inlet EGT probes',
  },
  {
    id: 'crankshaft',
    name: 'Crankcase & Rotating Crankshaft',
    shortLabel: 'Crankshaft',
    category: 'Kinematics & Structural Dynamics',
    telemetryChannels: ['rpm', 'vibration_rms', 'vibration_peak'],
    inspectionGuide:
      'Monitor RMS vibration (< 4.5 mm/s nominal), main journal bearings, and crankcase harmonics.',
    educationalNote:
      'Animated kinematic crank and piston throw driven proportionally by synthetic RPM.',
    sensorLocation: 'Crankcase single-axis accelerometer & Hall-effect crank speed pickup',
  },
  {
    id: 'propeller',
    name: 'Propeller Reduction Drive Hub',
    shortLabel: 'Propeller Drive',
    category: 'Thrust Transmission',
    telemetryChannels: ['rpm', 'engine_load', 'vibration_peak'],
    inspectionGuide:
      'Inspect reduction gearbox backlash, dog-clutch wear, and dynamic hub balance.',
    educationalNote:
      'Generic front reduction hub and 2-blade rotor proxy for bench load visualization.',
    sensorLocation: 'Front gearbox housing shock & torque-load virtual estimate',
  },
  {
    id: 'electrical',
    name: 'Alternator & 28V Power Bus',
    shortLabel: 'Electrical Bus',
    category: 'Power & Ignition Supply',
    telemetryChannels: ['battery_voltage', 'alternator_current'],
    inspectionGuide:
      'Check 28V DC bus stability (26–29 V nominal), regulator ripple, and alternator drive.',
    educationalNote:
      'Rear-mounted generator proxy representing DC bus voltage and current draw.',
    sensorLocation: '28V DC bus voltage tap & alternator Hall current shunt',
  },
  {
    id: 'sensors',
    name: 'Transducer Harness & CAN 2.0B Bridge',
    shortLabel: 'CAN & Sensors',
    category: 'Signal Integrity Layer',
    telemetryChannels: ['signal_quality', 'can_frame_id', 'validation_status'],
    inspectionGuide:
      'Inspect 120-ohm CAN termination, thermocouple cold-junction harness, and frame continuity.',
    educationalNote:
      'Visualizes the pre-diagnostic sensor health validation nodes across the engine frame.',
    sensorLocation: 'Distributed harness nodes routed to the virtual CAN 2.0B bus',
  },
];

export function getHealthHex(score: number): string {
  if (score >= 90) return '#0D9488'; // Healthy teal
  if (score >= 75) return '#E9A23B'; // Warning amber
  return '#DC525D'; // Critical crimson
}

export function getThermalHex(tempC: number, scale: 'cht' | 'egt'): string {
  if (scale === 'cht') {
    if (tempC >= 145) return '#DC525D';
    if (tempC >= 132) return '#E9A23B';
    return '#0D9488';
  }
  if (tempC >= 850) return '#DC525D';
  if (tempC >= 800) return '#E9A23B';
  return '#0D9488';
}

export function getPartLiveSummary(partId: TwinPartId, t: EngineTelemetry, h: SubsystemHealth) {
  switch (partId) {
    case 'combustion':
      return [
        { label: 'CHT Avg', value: `${t.cht_avg} °C` },
        { label: 'EGT Avg', value: `${t.egt_avg} °C` },
        { label: 'Cyl 3 EGT', value: `${t.egt_3} °C` },
        { label: 'Efficiency', value: `${t.efficiency}%` },
      ];
    case 'fuel_system':
      return [
        { label: 'Fuel Flow', value: `${t.fuel_flow} L/h` },
        { label: 'Timing', value: `${t.injection_timing} °BTDC` },
        { label: 'Tank Level', value: `${t.fuel_level} L` },
        { label: 'Cyl 3 EGT', value: `${t.egt_3} °C` },
      ];
    case 'lubrication':
      return [
        { label: 'Oil Pressure', value: `${t.oil_pressure} bar` },
        { label: 'Oil Temp', value: `${t.oil_temperature} °C` },
        { label: 'Subsystem', value: `${h.lubrication}%` },
        { label: 'RPM', value: `${t.rpm}` },
      ];
    case 'cooling':
      return [
        { label: 'CHT Avg', value: `${t.cht_avg} °C` },
        { label: 'CHT 3', value: `${t.cht_3} °C` },
        { label: 'Ambient', value: `${t.ambient_temperature} °C` },
        { label: 'Subsystem', value: `${h.cooling}%` },
      ];
    case 'exhaust':
      return [
        { label: 'EGT Avg', value: `${t.egt_avg} °C` },
        { label: 'Boost MAP', value: `${t.manifold_pressure} hPa` },
        { label: 'Cyl 1/3', value: `${t.egt_1}/${t.egt_3} °C` },
        { label: 'Subsystem', value: `${h.exhaust}%` },
      ];
    case 'crankshaft':
      return [
        { label: 'Speed', value: `${t.rpm} RPM` },
        { label: 'Vib RMS', value: `${t.vibration_rms} mm/s` },
        { label: 'Vib Peak', value: `${t.vibration_peak} mm/s` },
        { label: 'Hours', value: `${t.engine_hours} hrs` },
      ];
    case 'propeller':
      return [
        { label: 'RPM', value: `${t.rpm}` },
        { label: 'Torque Load', value: `${t.engine_load}%` },
        { label: 'Vib Peak', value: `${t.vibration_peak} mm/s` },
        { label: 'Subsystem', value: `${h.propeller}%` },
      ];
    case 'electrical':
      return [
        { label: 'DC Bus', value: `${t.battery_voltage} V` },
        { label: 'Alternator', value: `${t.alternator_current} A` },
        { label: 'Throttle', value: `${t.throttle}%` },
        { label: 'Subsystem', value: `${h.electrical}%` },
      ];
    case 'sensors':
      return [
        { label: 'Signal Qual', value: `${t.signal_quality}%` },
        { label: 'CAN Frame', value: t.can_frame_id },
        { label: 'Validation', value: t.validation_status },
        { label: 'Subsystem', value: `${h.sensors}%` },
      ];
  }
}
