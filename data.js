/* Hidden Sea Marine — Vessel Handover Inspection: data model & checklist content */
(function (root) {
  "use strict";
  var DASH = "\u2014", DOT = "\u00b7";

  var STATUSES = [
    { key: "Accept",    label: "Accept",          color: "#1E7A34" },
    { key: "Condition", label: "Accept w/ cond.", color: "#B07A00" },
    { key: "Reject",    label: "Reject",          color: "#9E131C" },
    { key: "NA",        label: "N/A",             color: "#808080" }
  ];

  var BOATS = [
    { id:"V-01", loc:"North Jeddah",   size:"15 m", cat:"1", eng:"Volvo Penta D6 "+DASH+" 2\u00d7440 HP "+DASH+" Diesel", cond:"New",      t:"15", coast:"Red Sea" },
    { id:"V-02", loc:"Jubail",         size:"15 m", cat:"1", eng:"Volvo Penta D6 "+DASH+" 2\u00d7440 HP "+DASH+" Diesel", cond:"Semi-New", t:"15", coast:"Arabian Gulf" },
    { id:"V-03", loc:"Al-Qunfudhah",   size:"15 m", cat:"1", eng:"Volvo Penta D6 "+DASH+" 2\u00d7440 HP "+DASH+" Diesel", cond:"Semi-New", t:"15", coast:"Red Sea" },
    { id:"V-04", loc:"North Jeddah",   size:"12 m", cat:"2", eng:"Yamaha Outboard "+DASH+" 300 HP "+DASH+" Petrol",       cond:"New",      t:"12", coast:"Red Sea" },
    { id:"V-05", loc:"Jeddah",         size:"12 m", cat:"2", eng:"Yamaha Outboard "+DASH+" 300 HP "+DASH+" Petrol",       cond:"New",      t:"12", coast:"Red Sea" },
    { id:"V-06", loc:"Jubail",         size:"12 m", cat:"2", eng:"Yamaha Outboard "+DASH+" 300 HP "+DASH+" Petrol",       cond:"New",      t:"12", coast:"Arabian Gulf" },
    { id:"V-07", loc:"Al-Qunfudhah",   size:"12 m", cat:"2", eng:"Yamaha Outboard "+DASH+" 300 HP "+DASH+" Petrol",       cond:"New",      t:"12", coast:"Red Sea" },
    { id:"V-08", loc:"Yanbu",          size:"12 m", cat:"2", eng:"Yamaha Outboard "+DASH+" 300 HP "+DASH+" Petrol",       cond:"New",      t:"12", coast:"Red Sea" },
    { id:"V-09", loc:"Al-Rais",        size:"10 m", cat:"3", eng:"Yamaha Outboard "+DASH+" 250 HP "+DASH+" Petrol",       cond:"Semi-New", t:"10", coast:"Red Sea" },
    { id:"V-10", loc:"Jeddah",         size:"10 m", cat:"3", eng:"Yamaha Outboard "+DASH+" 250 HP "+DASH+" Petrol",       cond:"Semi-New", t:"10", coast:"Red Sea" },
    { id:"V-11", loc:"Jubail",         size:"10 m", cat:"3", eng:"Yamaha Outboard "+DASH+" 250 HP "+DASH+" Petrol",       cond:"Semi-New", t:"10", coast:"Arabian Gulf" },
    { id:"V-12", loc:"Al-Qunfudhah",   size:"10 m", cat:"3", eng:"Yamaha Outboard "+DASH+" 250 HP "+DASH+" Petrol",       cond:"Semi-New", t:"10", coast:"Red Sea" },
    { id:"V-13", loc:"Al-Lith",        size:"10 m", cat:"3", eng:"Yamaha Outboard "+DASH+" 250 HP "+DASH+" Petrol",       cond:"Semi-New", t:"10", coast:"Red Sea" },
    { id:"V-14", loc:"Farasan Islands",size:"10 m", cat:"3", eng:"Yamaha Outboard "+DASH+" 250 HP "+DASH+" Petrol",       cond:"Semi-New", t:"10", coast:"Red Sea" },
    { id:"V-15", loc:"Jubail",         size:"11 m", cat:"4", eng:"Yamaha Outboard "+DASH+" 250 HP "+DASH+" Petrol",       cond:"Old",      t:"11", coast:"Arabian Gulf" },
    { id:"V-16", loc:"Al-Qatif",       size:"11 m", cat:"4", eng:"Yamaha Outboard "+DASH+" 250 HP "+DASH+" Petrol",       cond:"Old",      t:"11", coast:"Arabian Gulf" }
  ];

  var BANK = {
    DOC: [
      "Vessel registration document present and valid",
      "AIS device licence (CST) present "+DASH+" record licence no. & expiry",
      "Boat licence present "+DASH+" record licence no. & expiry",
      "TGA vessel licence present "+DASH+" record licence no. & expiry",
      "Insurance / third-party liability cover documentation sighted",
      "Maintenance / service history received (note if none available)",
      "Operating manuals aboard (engine, generator, equipment) "+DASH+" note any missing"
    ],
    HULL: [
      "Hull exterior (fibreglass) "+DASH+" no cracks, gelcoat crazing, blisters, or impact damage",
      "Moisture check / signs of previous repair recorded",
      "Keel, stem, and transom integrity verified",
      "Anti-fouling paint condition (underside / keel) assessed",
      "Through-hull fittings and seacocks operational and leak-free",
      "Bilge dry "+DASH+" no standing water or leaks (note source if wet)",
      "Bilge pumps operational "+DASH+" automatic and manual",
      "High-water bilge alarm tested and operational",
      "Hatches and watertight closures seal properly",
      "Deck non-slip surfaces intact",
      "Shade / hard-top (roof) and its supports sound and secure",
      "SAR / recovery access (side boarding door or gate) present and functional",
      "Storage spaces / lockers clean, dry, and serviceable",
      "Tank spaces (fuel & water compartments) sound and well maintained"
    ],
    ENG15: [
      "Engine oil level and condition "+DASH+" both engines",
      "Coolant level and condition "+DASH+" no leaks",
      "Fuel filters / water separators inspected "+DASH+" condition recorded",
      "Fuel lines and connections leak-free",
      "Both engines started from cold and run "+DASH+" no abnormal noise or smoke",
      "RPM gauges functional and reading correctly",
      "Engine temperatures within normal operating range",
      "Throttle and gear controls smooth and responsive "+DASH+" both engines",
      "Propellers and shafts "+DASH+" no cavitation damage, fouling, or distortion",
      "Shaft seals / cutlass bearings condition acceptable",
      "Raw-water cooling circulation confirmed (intake, strainer, flow)",
      "Engine compartment clean, tidy, dry, and well maintained",
      "Engine running hours recorded "+DASH+" both engines"
    ],
    ENGOB: [
      "Outboard mounting / bracket secure "+DASH+" no corrosion or cracking",
      "Power tilt & trim operational through full range",
      "Lower-unit gear oil level and condition (no water contamination)",
      "Water pump / impeller "+DASH+" tell-tale stream flowing strongly",
      "Sacrificial anodes condition "+DASH+" note if heavily wasted",
      "Propeller condition "+DASH+" no damage, fouling, or distortion",
      "Engine started and run "+DASH+" no abnormal noise or smoke",
      "Throttle / shift controls smooth and responsive",
      "Fuel lines, primer bulb, and connections leak-free",
      "Engine cowling and powerhead clean "+DASH+" no corrosion or oil leaks",
      "Engine running hours / usage recorded"
    ],
    ELEC: [
      "Battery bank voltage within spec; batteries secured",
      "Battery terminals clean "+DASH+" no corrosion",
      "DC circuit breakers and fuses sound",
      "Wiring and cables in good condition "+DASH+" tidy, secured, no chafe",
      "Navigation lights operational "+DASH+" port, starboard, stern (+ all-round / anchor where fitted)",
      "Interior / deck lighting functional",
      "Shore-power inlet and battery charger functional (where fitted)",
      "Bilge blower operational (petrol vessels)"
    ],
    STEER: [
      "Steering checked end-to-end: helm "+DASH+" linkage / hydraulics "+DASH+" engine",
      "Full travel lock-to-lock "+DASH+" no excessive play or stiffness",
      "Steering gear, pivots, and bearings greased",
      "Hydraulic fluid level correct "+DASH+" no leaks (where hydraulic)",
      "Emergency tiller / backup steering available (where fitted)"
    ],
    GEN: [
      "Generator starts and runs; reaches rated voltage / frequency under load",
      "Oil level and condition; coolant (if fitted)",
      "Seawater intake / strainer clear; raw-water flow; impeller condition",
      "Wet exhaust system "+DASH+" cooling water present, no leaks",
      "Diesel fuel supply, filter, and lines leak-free",
      "Drive belts and hoses condition",
      "Control panel "+DASH+" output, breakers, alarms; start battery",
      "Mounts / anti-vibration and sound shield; no abnormal noise",
      "Generator running hours recorded"
    ],
    AC: [
      "Air-conditioning unit(s) operational and cooling effectively",
      "Seawater cooling pump / flow and strainer clear",
      "Condensate drainage clear; no leaks",
      "Controls functional; overall condition recorded"
    ],
    NAV: [
      "Magnetic / steering compass present; deviation card aboard",
      "GPS / chartplotter (Garmin) powered and acquiring a fix",
      "Depth / echo sounder operational",
      "AIS transponder present and transmitting; MMSI confirmed (CST-licensed)",
      "Radar powered and sweeping (where fitted)",
      "VHF radio installed; DSC tested; distress-button guard in place",
      "Navigation charts / publications present"
    ],
    DECK: [
      "Deck hardware (cleats, fairleads, bollards) secure and undamaged",
      "Mooring lines in good condition "+DASH+" no chafe or fraying",
      "Fenders present and in good condition",
      "Emergency anchor with chain / rode present and serviceable",
      "Anchor windlass / winch operational (where fitted)",
      "Boarding ladders "+DASH+" fixed and portable "+DASH+" sound, not broken or rusty"
    ],
    SAFETY: [
      "Lifejackets / PFDs "+DASH+" count and condition recorded; within service",
      "Life ring(s) with throw line accessible",
      "Liferaft present "+DASH+" valid service date (where required)",
      "EPIRB "+DASH+" registered; battery within expiry",
      "Flares / pyrotechnics within expiry; location marked",
      "Fire extinguishers "+DASH+" charged (gauge green), within service date",
      "Fire blanket / bucket available",
      "First-aid kit stocked and accessible",
      "Sound signal / horn operational",
      "Man-overboard recovery equipment available"
    ],
    FACIL: [
      "Sleeping cabin "+DASH+" condition, joinery, and ventilation",
      "Marine head / holding tank "+DASH+" functional; condition recorded",
      "Fresh-water tank "+DASH+" level and condition recorded"
    ],
    CRANE: [
      "Crane structure (boom, pedestal, welds, bolts) "+DASH+" no cracks or corrosion",
      "Hydraulics "+DASH+" pump, cylinders, hoses "+DASH+" no leaks; fluid level correct",
      "Wire rope "+DASH+" no fraying, kinks, or corrosion; correct lay",
      "Hook with working safety latch; sheaves / blocks free and greased",
      "Slew / luff / winch operate smoothly (no-load); brake holds without creep",
      "Controls responsive; emergency stop; limit / overload protection (if fitted)",
      "SWL marking legible; valid load-test certificate date recorded"
    ],
    DAVIT: [
      "Davit arm and base / pivot "+DASH+" no cracks, corrosion, or bending; bolts secure",
      "Extends / retracts and swings outboard smoothly; locking pin engages",
      "Deployment line / cable + block or winch (where fitted) "+DASH+" sound, free-running",
      "Attachment hook / shackle secure; stows and locks when not in use",
      "Pivots greased; hydraulic operation leak-free (if fitted)"
    ],
    DIVING: [
      "Scuba compressor runs and reaches pressure (if equipped "+DASH+" 3 of 5)",
      "Breathing-air filters "+DASH+" condition / last change",
      "Dive cylinders "+DASH+" pressure, hydro / visual test date, valves",
      "Filling whip, hoses, gauges condition; dive-gear stowage secure",
      "Client scientific instruments aboard "+DASH+" presence / condition (record only)"
    ],
    SEATRIAL: [
      "Vessel taken underway "+DASH+" handling normal",
      "Speed vs specification recorded (15 m \u226518 kn / 12 m \u226520 kn)",
      "Steering response under way satisfactory",
      "Engine temperatures / pressures stable at cruise",
      "Generator satisfactory under load (15 m / 12 m)",
      "No abnormal vibration, noise, or alarms"
    ],
    RECOMM: [
      "Reason for out-of-service status recorded",
      "Engine turns over / starts "+DASH+" compression and fuel-system state",
      "Hull integrity after lay-up "+DASH+" structural and osmosis check",
      "Electrical and steering systems functional after lay-up",
      "Estimated works, parts, and lead-time to return to service",
      "Recommendation: re-commission / further survey / not viable"
    ]
  };

  function fuelBank(t) {
    var a = ["Fuel level recorded and logged "+DASH+" main propulsion"];
    if (t === "12") a.push("Generator diesel tank level recorded (separate from petrol)");
    a.push("Fuel tank vents unobstructed",
           "No fuel odour in compartment or bilge",
           "Fuel fill cap(s) secured and watertight",
           "Day tank / transfer pump operational (if fitted)");
    return a;
  }

  // Ordered, type-aware section list for a boat. Returns [{ letter, title, items:[text,...] }]
  function sectionsFor(boat) {
    var t = boat.t, out = [], n = 0;
    function add(title, items) { out.push({ letter: String.fromCharCode(64 + (++n)), title: title, items: items }); }
    var is15 = t === "15", is12 = t === "12", is11 = t === "11";
    var hasGen = is15 || is12, hasAC = is15 || is12, hasCabin = is15 || is12;
    add("Documentation & Licences", BANK.DOC);
    add("Hull & Structure", BANK.HULL);
    add("Engine & Propulsion", is15 ? BANK.ENG15 : BANK.ENGOB);
    add("Electrical System", BANK.ELEC);
    add("Steering & Controls", BANK.STEER);
    add("Fuel System", fuelBank(t));
    if (hasGen) add("Generator", BANK.GEN);
    if (hasAC) add("Air-Conditioning", BANK.AC);
    add("Navigation & Communication", BANK.NAV);
    add("Deck & Mooring", BANK.DECK);
    add("Safety / Life-Saving & Fire-Fighting", BANK.SAFETY);
    if (hasCabin) add("Onboard Facilities", BANK.FACIL);
    if (is15) add("Crane", BANK.CRANE);
    add("Deployment Davit", BANK.DAVIT);
    if (is12) add("Diving / Scientific Equipment", BANK.DIVING);
    add("Sea Trial", BANK.SEATRIAL);
    if (is11) add("Re-Commissioning Assessment (Out-of-Service Vessel)", BANK.RECOMM);
    return out;
  }

  var API = { STATUSES: STATUSES, BOATS: BOATS, sectionsFor: sectionsFor, DASH: DASH, DOT: DOT };
  if (typeof module !== "undefined" && module.exports) module.exports = API;
  if (root) root.HSM_DATA = API;
})(typeof window !== "undefined" ? window : null);
