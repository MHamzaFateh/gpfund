import React, { useState, useMemo, useEffect, useCallback,useRef } from "react";
import {
  View,
  Text,
  TextInput,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Switch,
} from "react-native";
import { Picker } from "@react-native-picker/picker";
import { StatusBar } from "expo-status-bar";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import { Alert, Platform } from "react-native";
import {mymonths,mysub,irate,getvalue,minusonemonth,stdt,formatDateInput,maxdates,newmnths,joinYear,getEffectiveValue,
  getDtlstIndex,myrectdt,getdvalue,datetounixdays,dotdt,dateStrToExcelSerialrev
  } from "./utils";
// import { Balance, Filter } from "@mui/icons-material";

export default function PensionApp() {
  // Dark mode state
  const [isDarkMode, setIsDarkMode] = useState(true);

  // Theme colors - Government of Pakistan (Green & Golden)
  const theme = {
    light: {
      background: "#f0f8f0", // Light green tint
      surface: "#ffffff",
      text: "#1a4d1a", // Dark green text
      textSecondary: "#2d5a2d", // Medium green
      border: "#c4d4c4", // Light green border
      inputBg: "#ffffff",
      inputBorder: "#8fb88f", // Medium green border
      headerBg: "#0d4f0d", // Dark green (Pakistan flag green)
      headerText: "#FFD700", // Golden text
      cardBg: "#ffffff",
      shadow: "#000000",
      readOnlyBg: "#f5f9f5", // Very light green
      tableHeader: "#1a5f1a", // Medium-dark green
      tableRow: "#ffffff",
      tableRowAlt: "#f5f9f5", // Very light green alternate
    },
    dark: {
      background: "#121212", // Dark gray (traditional dark mode)
      surface: "#1e1e1e", // Dark gray surface
      // text: "#E0E0E0", // Light gray text
      text: "#B58100",
      //#212121", // Light gray text
      textSecondary: "#B0B0B0", // Medium gray
      border: "#333333", // Dark gray border
      inputBg: "#1e1e1e", // Dark gray input
      inputBorder: "#404040", // Medium gray border
      headerBg: "#0d4f0d", // Dark green (Pakistan flag green) - keep for theme
      headerText: "#FFD700", // Golden text
      cardBg: "#1e1e1e", // Dark gray card
      shadow: "#000000",
      readOnlyBg: "#2a2a2a", // Slightly lighter gray
      tableHeader: "#1a5f1a", // Medium-dark green (accent)
      tableRow: "#1e1e1e", // Dark gray
      // tableRow: "#ffffff", // Slightly lighter gray on hover
      tableRowAlt: "#252525", // Slightly lighter gray alternate
      // tableRowAlt: "#ffffff", // Very light green alternate
    },
  };

  const colors = isDarkMode ? theme.dark : theme.light;

  // ---------------- Helpers ----------------

  const isValidDateString = (str) => {
  // Check if string matches dd.mm.yyyy, dd-mm-yyyy, or dd/mm/yyyy
  return /^[0-3]?\d[.\-/][0-1]?\d[.\-/]\d{4}$/.test(str);
};
const dateToNumeric = (dateStr) => {
  if (!dateStr || !dateStr.includes(".")) return 0;
  const [day, month, year] = dateStr.split(".").map(Number);
  return year * 10000 + month * 100 + day; // e.g., "01.12.2024" -> 20241201
};
const parseDateSafe = (str) => {
  if (!isValidDateString(str)) return null;
  const [day, month, year] = str.split(/[.\-/]/).map(Number);
  return new Date(year, month - 1, day);
};
const isFullDate = (str) => /^\d{2}[.\-/]\d{2}[.\-/]\d{4}$/.test(str);
 const rectdt = (str) => {
    if (!str) return new Date(); // default today
    const [d, m, y] = str.split(/[^\d]/); // handle 20.02.2026 or 20-02-2026
    const date = new Date(`${y}-${m}-${d}`);
    return isNaN(date) ? new Date() : date; // fallback if invalid
  };
  // const dages = (a,b)=> (b-a)/(1000*60*60*24*365.25);
    const sf = v => parseFloat(v || 0);
    const dages = (a, b) => {
    if (!a || !b) return null;   // stop if invalid
    return (b - a) / (1000 * 60 * 60 * 24 * 365.25);
  }; 

  const isCompleteDate = (str) => {
    if (!str || typeof str !== "string") return false;
    return /^(0[1-9]|[12][0-9]|3[01])\.(0[1-9]|1[0-2])\.\d{4}$/.test(str.trim());
  };  

  // const formatDateShort = (dateInput) => {
  //   if (!dateInput) return "";
  //   const date = new Date(dateInput);
  //   if (isNaN(date.getTime())) return "";
  //   const monthNames = [
  //     "Jan",
  //     "Feb",
  //     "Mar",
  //     "Apr",
  //     "May",
  //     "Jun",
  //     "Jul",
  //     "Aug",
  //     "Sep",
  //     "Oct",
  //     "Nov",
  //     "Dec",
  //   ];
    
  //   const month = monthNames[date.getMonth()];
  //   const year = date.getFullYear().toString().slice(-2);
  //   return `${month}.${year}`;
  // };
  
  

  // Format placeholders for input fields
  const getInputPlaceholder = (index) => {
    const dateFields = [0, 1, 2,13,14]; // dob, doa, dor, upto, dod
    if (dateFields.includes(index)) {
      return "dd.mm.yyyy";
    }
    const numericFields = [3, 4, 5, 6, 7, 8, 9, 10, 11, 12,15]; // Bps, Stage, Bpay, etc.
    if (numericFields.includes(index)) {
      return "";
    }
    return "";
  };
  // Converts "dd.mm.yyyy" string -> Excel serial number (e.g., "01.07.1990" -> 33055)
const dateStrToExcelSerial = (dateStr) => {
  if (!dateStr || typeof dateStr !== "string" || !dateStr.includes(".")) return 0;
  const parts = dateStr.trim().split(".");
  if (parts.length !== 3) return 0;

  const [day, month, year] = parts.map(Number);
  if (!day || !month || !year || String(year).length < 4) return 0;

  const utcMillis = Date.UTC(year, month - 1, day);
  return Math.floor(utcMillis / 86400000) + 25569;
};


  const scaledt = ["01.07.1972",	"01.07.1986",	"01.07.1987",	"01.08.1991",	"01.03.1995",	"01.12.2001",
    	"01.09.2005",	"01.08.2008",	"01.08.2011",	"01.08.2015",	"01.08.2016",	"01.08.2017",	"01.10.2022",
      	"01.07.2026",	"31.03.2066",	"31.12.9999"];

  const	grade1 =[	0,	20,	25,	35,	50,	85,	100,	130,	212,	274,	337,	400,	600,	722,	722,	722,	];
  const	grade2 =[	0,	20,	40,	60,	85,	145,	170,	230,	373,	482,	596,	710,	1060,	1273,	1273,	1273,	];
  const	grade3 =[	0,	25,	45,	65,	85,	160,	180,	250,	403,	522,	646,	770,	1150,	1382,	1382,	1382,	];
  const	grade4 =[	0,	25,	45,	70,	90,	170,	190,	270,	433,	562,	692,	830,	1230,	1483,	1483,	1483,	];
  const	grade5 =[	0,	30,	50,	70,	95,	180,	210,	290,	465,	604,	745,	890,	1330,	1598,	1598,	1598,	];
  const	grade6 =[	0,	30,	50,	75,	100,	195,	220,	305,	498,	643,	798,	950,	1420,	1704,	1704,	1704,	];
  const	grade7 =[	0,	50,	55,	80,	100,	205,	230,	320,	530,	686,	844,	1010,	1500,	1805,	1805,	1805,	];
  const	grade8 =[	0,	50,	60,	85,	110,	215,	250,	340,	563,	729,	897,	1070,	1600,	1922,	1922,	1922,	];
  const	grade9 =[	0,	60,	60,	90,	120,	230,	260,	365,	595,	772,	951,	1140,	1700,	2032,	2032,	2032,	];
  const	grade10 =[	0,	60,	65,	95,	125,	245,	280,	395,	635,	822,	1012,	1210,	1800,	2157,	2157,	2157,	];
  const	grade11 =[	0,	70,	70,	100,	130,	265,	300,	415,	675,	873,	1081,	1290,	1920,	2306,	2306,	2306,	];
  const	grade12 =[	0,	70,	75,	105,	145,	455,	520,	720,	1160,	1504,	1851,	2220,	3300,	3964,	3964,	3964,	];
  const	grade13 =[	0,	80,	130,	180,	245,	495,	560,	780,	1260,	1634,	2010,	2400,	3570,	4290,	4290,	4290,	];
  const	grade14 =[	0,	80,	140,	195,	265,	540,	620,	850,	1372,	1775,	2194,	2620,	3900,	4673,	4673,	4673,	];
  const	grade15 =[	0,	100,	150,	225,	285,	585,	670,	925,	1520,	1965,	2425,	2890,	4290,	5154,	5154,	5154,	];
  const	grade16 =[	0,	150,	175,	250,	325,	660,	760,	1050,	1760,	2275,	2806,	3340,	4960,	5962,	5962,	5962,	];
  const	grade17 =[	0,	200,	250,	350,	450,	870,	1000,	1380,	2240,	2898,	3579,	4270,	6350,	7619,	7619,	7619,	];
  const	grade18 =[	0,	250,	300,	425,	555,	1120,	1290,	1780,	2800,	3635,	4471,	5360,	7960,	9562,	9562,	9562,	];
  const	grade19 =[	0,	350,	400,	575,	780,	1485,	1700,	2350,	3760,	4872,	5998,	7180,	10660,	12801,	12801,	12801,	];
  const	grade20 =[	0,	400,	500,	675,	920,	1710,	1970,	2715,	4196,	5444,	6693,	8050,	11950,	14350,	14350,	14350,	];
  const	grade21 =[	0,	450,	550,	775,	1040,	1905,	2190,	3025,	4656,	6041,	7426,	8940,	13260,	15930,	15930,	15930,	];
  const	grade22 =[	0,	500,	600,	850,	1120,	2100,	2410,	3330,	5148,	6678,	8210,	9880,	14660,	17605,	17605,	17605,	];
      
  // const crtdt = (new Date());
  // const lstday = new Date(crtdt.getFullYear(), crtdt.getMonth() + 1, 0);
  // const revlstday = dotdt(lstday);
  const ROW_COUNT = 30;
  const DEFAULT_ROW_COUNT = 30;
  const [rowCountInput, setRowCountInput] = useState(String(DEFAULT_ROW_COUNT));

  // Safe parsed integer (clamped between 1 and 100 so arrays never crash while typing)
  const activeRowCount = Math.max(1, Math.min(50, parseInt(rowCountInput, 10) || DEFAULT_ROW_COUNT));

  const DEFAULT_MONTH = "12";
  const START_YEAR = 1986;
  
   
  const leftLabels = ["Rate1","Rate2",	"Rate3",	"Rate4",	"Rate5",	"Rate6",	"Rate7",	"Rate8",	"Rate9",	"Rate10",	"Rate11",	"Rate12",
  	"Rate13",	"Rate14",	"Rate15",	"Rate16",	"Rate17",	"Rate18",	"Rate19",	"Rate20",	"Rate21",	"Rate22",	"Rate23",
  	"Rate24",	"Rate25",	"Rate26",	"Rate27",	"Rate28",	"Rate29",	"Rate30","Rate31"];
  // const dtlst =[
  //   "01.07.1990",	"01.04.1991",	"01.03.2005",	"01.03.2005",	"01.12.2005",	"01.10.2006",	"01.04.2010",	"01.11.2018",	"01.08.2020",
  //   "01.08.2020","01.08.2022","01.08.2026"
  // ];
  // 1. Month (1..12) and Year (1986..2057) Columns (Length 30)-----fill(""));
  // const [monthCol, setMonthCol] = useState(Array(ROW_COUNT).fill(DEFAULT_MONTH));
  
  const [monthCol, setMonthCol] = useState(Array(ROW_COUNT).fill(""));
  const [yearCol, setYearCol] = useState(Array(ROW_COUNT).fill(""));
  // const [yearCol, setYearCol] = useState(() =>
  //   Array.from({ length: ROW_COUNT }, (_, i) => String(START_YEAR + i))
  // );
  
  const monthOptions = useMemo(
    () => Array.from({ length: 12 }, (_, i) => String(i + 1)),
    []
  );
  const yearOptions = useMemo(
    () => Array.from({ length: 2057 - 1986 + 1 }, (_, i) => String(1986 + i)),
    []
  );
  
  // 2. Automatically concatenate "01" + monthCol + yearCol into entriesCol2 (Length 30)
  
  // const entriesCol2 = useMemo(() => {
  //   return Array.from({ length: ROW_COUNT }, (_, i) => {
  //     const m = monthCol[i] || DEFAULT_MONTH;
  //     const y =
  //       yearCol[i] && yearCol[i].length === 4
  //         ? yearCol[i]
  //         : String(START_YEAR + i);
  //     const paddedMonth = String(m).padStart(2, "0");
  //     return `01.${paddedMonth}.${y}`;
  //   });
  // }, [monthCol, yearCol]);
//     const [entriesCol2, setEntriesCol2] = useState(() =>
//   Array.from({ length: ROW_COUNT }, (_, i) => {
//     const paddedMonth = String(DEFAULT_MONTH).padStart(2, "0");
//     return `01.${paddedMonth}.${START_YEAR + i}`;
//   })
// );
  const [entriesCol2, setEntriesCol2] = useState(Array(30).fill(""));
  const [entriesCol3, setEntriesCol3] = useState(Array(30).fill("")); 
  const [entriesCol4, setEntriesCol4] = useState(Array(30).fill("")); 

  const [entriesCol5, setEntriesCol5] = useState(Array(30).fill(""));
  const [entriesCol6, setEntriesCol6] = useState(Array(30).fill("")); 
  const [entriesCol7, setEntriesCol7] = useState(Array(30).fill(""));
  const [entriesCol8, setEntriesCol8] = useState(Array(30).fill("")); 
  const [entriesCol9, setEntriesCol9] = useState(Array(30).fill(""));
  const [entriesCol10, setEntriesCol10] = useState(Array(30).fill("")); 
  // const [entriesCol11, setEntriesCol11] = useState(Array(30).fill(""));
  // const [entriesCol11, setEntriesCol11] = useState(() => {
  //   const initialdt = Array(ROW_COUNT).fill("");
  //   initialdt[0] = "01.07.1986";
  //   return initialdt;
  // });

  // const [entriesCol12, setEntriesCol12] = useState(() => {
  //   const initial = Array(ROW_COUNT).fill("");
  //   initial[0] = "1";
  //   return initial;
  // });
  // Set the first element to the value of entriesCol2[0] or 0 if undefined---"01.07.1972"
  const [entriesCol11, setEntriesCol11] = useState(() => {
  const initialdt = Array(30).fill("");
  initialdt[0] = entriesCol2[0] || "01.07.1972" ; 
  return initialdt;
});
  useEffect(() => {
  setEntriesCol11(prev => {
    const newData = [...prev];

    const updatedDate = entriesCol2[0] || "01.07.1972";

    if (newData[0] === updatedDate) {
      return prev;
    }

    newData[0] = updatedDate;

    return newData;
  });
}, [entriesCol2[0]]);

  // const [entriesCol12, setEntriesCol12] = useState(Array(11).fill(""));
  const [showDateGradeChart, setShowDateGradeChart] = useState(true);
  const [myc, setMyc] = useState("Yearwise");
  const [govt, setGovt] = useState("Federal");
  const [formula, setFormula] = useState("F2A");
  const [opt, setOpt] = React.useState("Mannualsubscription");
  const [interestapply, setInterestapply] = React.useState("Interestyes");
  const [sptype, setSptype] = React.useState("super"); 
  const [tree, setTree] = useState([]); // this will store our table data
  const [mtree, setMtree] = useState([]); // this will store our table data
  const [fiscalOptions, setFiscalOptions] = useState([]);
  const [selectedFiscalYear, setSelectedFiscalYear] = useState("");
  // State to track user edits for Adjustincmt. Example: { "01.12.2002": 500 }
  // const [manualAdjustments, setManualAdjustments] = useState({});
  // const [manualAdjust, setmanualAdjust] = useState({});
  const [manualAdjust, setmanualAdjust] = useState({});
  const treeScrollRef = useRef(null);
//   const [entriesCol12, setEntriesCol12] = useState(() => {
//   const initial = Array(30).fill("");
//   initial[0] = "1";
//   return initial;
// });
// 2. Initialize entriesCol12[0] to 1 when "Interestyes", else 0
const [entriesCol12, setEntriesCol12] = useState(() => {
  const initial = Array(30).fill("");
  initial[0] = interestapply === "Interestyes" ? 1 : 0;
  return initial;
});



  // 4. Picker Filter & Editable Table States
  const [selectedCol2Date, setSelectedCol2Date] = useState("");
  // const [firstRowVars, setFirstRowVars] = useState([0,0,0,0,0,0,0,0,0,0,0,0]); 
  // Inside your component:
  const [firstRowVars, setFirstRowVars] = useState([...scaledt]);
  const [grd1, setGrd1] = useState(() => [...grade1]);
  const [grd2, setGrd2] = useState(() => [...grade2]);
  const [grd3, setGrd3] = useState(() => [...grade3]);
  const [grd4, setGrd4] = useState(() => [...grade4]);
  const [grd5, setGrd5] = useState(() => [...grade5]);
  const [grd6, setGrd6] = useState(() => [...grade6]);
  const [grd7, setGrd7] = useState(() => [...grade7]);
  const [grd8, setGrd8] = useState(() => [...grade8]);
  const [grd9, setGrd9] = useState(() => [...grade9]);
  const [grd10, setGrd10] = useState(() => [...grade10]);
  const [grd11, setGrd11] = useState(() => [...grade11]);
  const [grd12, setGrd12] = useState(() => [...grade12]);
  const [grd13, setGrd13] = useState(() => [...grade13]);
  const [grd14, setGrd14] = useState(() => [...grade14]);
  const [grd15, setGrd15] = useState(() => [...grade15]);
  const [grd16, setGrd16] = useState(() => [...grade16]);
  const [grd17, setGrd17] = useState(() => [...grade17]);
  const [grd18, setGrd18] = useState(() => [...grade18]);
  const [grd19, setGrd19] = useState(() => [...grade19]);
  const [grd20, setGrd20] = useState(() => [...grade20]);
  const [grd21, setGrd21] = useState(() => [...grade21]);
  const [grd22, setGrd22] = useState(() => [...grade22]);
// const [dtlst, setDtlst] = useState([...INITIAL_DTLST]); 
  // 2. Initialize dtlst directly from [...firstRowVars] converted to Excel serial numbers
  // const [dtlst, setDtlst] = useState(() =>
  //   [...firstRowVars].map((d) => dateStrToExcelSerial(d))
  // );
  const dtlst = useMemo(
  () => firstRowVars.map(date => dateStrToExcelSerial(date)),
  [firstRowVars]
);
  const [subgrd1, setSubgrd1] = useState(() => grade1.map(Number));
  const [subgrd2, setSubgrd2] = useState(() => grade2.map(Number));
  const [subgrd3, setSubgrd3] = useState(() => grade3.map(Number));
  const [subgrd4, setSubgrd4] = useState(() => grade4.map(Number));
  const [subgrd5, setSubgrd5] = useState(() => grade5.map(Number));
  const [subgrd6, setSubgrd6] = useState(() => grade6.map(Number));
  const [subgrd7, setSubgrd7] = useState(() => grade7.map(Number));
  const [subgrd8, setSubgrd8] = useState(() => grade8.map(Number));
  const [subgrd9, setSubgrd9] = useState(() => grade9.map(Number));
  const [subgrd10, setSubgrd10] = useState(() => grade10.map(Number));
  const [subgrd11, setSubgrd11] = useState(() => grade11.map(Number));
  const [subgrd12, setSubgrd12] = useState(() => grade12.map(Number));
  const [subgrd13, setSubgrd13] = useState(() => grade13.map(Number));  
  const [subgrd14, setSubgrd14] = useState(() => grade14.map(Number));
  const [subgrd15, setSubgrd15] = useState(() => grade15.map(Number));
  const [subgrd16, setSubgrd16] = useState(() => grade16.map(Number));
  const [subgrd17, setSubgrd17] = useState(() => grade17.map(Number));
  const [subgrd18, setSubgrd18] = useState(() => grade18.map(Number));
  const [subgrd19, setSubgrd19] = useState(() => grade19.map(Number));
  const [subgrd20, setSubgrd20] = useState(() => grade20.map(Number));
  const [subgrd21, setSubgrd21] = useState(() => grade21.map(Number));
  const [subgrd22, setSubgrd22] = useState(() => grade22.map(Number));
 
  const [secondRowVars, setSecondRowVars] = useState(Array(11).fill(""));
  const [showCol2, setShowCol2] = useState(false);
  const [showCol3, setShowCol3] = useState(false);
  // const [dateErrors, setDateErrors] = useState({});
  const [showGrades, setShowGrades] = useState(true);
  const [showAllGrades, setShowAllGrades] = useState(false);
  const [freezeTree, setFreezeTree] = useState(true);
//   const handleChangeCol2 = (i, value) => {
//   setEntriesCol2(prev => {
//     if (prev[i] === value) return prev; // prevent useless rerender

//     const arr = [...prev];
//     arr[i] = value;
//     return arr;
//   });
// };

const handleChangeCol3 = (i, value) => {
  setEntriesCol3(prev => {
    const arr = [...prev];
    arr[i] = value === "" ? "" : Number(value);
    return arr;
  });
};
const handleChangeCol4 = (i, value) => {
  setEntriesCol4(prev => {
    const arr = [...prev];
    arr[i] = value === "" ? "" : Number(value);
    return arr;
  });
};

const handleChangeCol5 = (i, value) => {
  setEntriesCol5(prev => {
    if (prev[i] === value) return prev; // prevent useless rerender

    const arr = [...prev];
    arr[i] = value;
    return arr;
  });
};

// const handleChangeCol6 = (i, value) => {
//   setEntriesCol6(prev => {
//     const arr = [...prev];
//     arr[i] = value === "" ? "" : Number(value);
//     return arr;
//   });
// };
const handleChangeCol6 = (index, text) => {
  // Allow negative numbers and decimal values
  if (!/^-?\d*\.?\d*$/.test(text)) return;

  setEntriesCol6(prev => {
    const updated = [...prev];
    updated[index] = text;
    return updated;
  });
};
const handleChangeCol7 = (i, value) => {
  setEntriesCol7(prev => {
    if (prev[i] === value) return prev; // prevent useless rerender

    const arr = [...prev];
    arr[i] = value;
    return arr;
  });
};

const handleChangeCol8 = (i, value) => {
  setEntriesCol8(prev => {
    const arr = [...prev];
    arr[i] = value === "" ? "" : Number(value);
    return arr;
  });
};
const handleChangeCol9 = (i, value) => {
  setEntriesCol9(prev => {
    if (prev[i] === value) return prev; // prevent useless rerender

    const arr = [...prev];
    arr[i] = value;
    return arr;
  });
};

const handleChangeCol10 = (i, value) => {
  setEntriesCol10(prev => {
    const arr = [...prev];
    arr[i] = value === "" ? "" : Number(value);
    return arr;
  });
};
const handleChangeCol11 = (i, value) => {
  setEntriesCol11(prev => {
    if (prev[i] === value) return prev; // prevent useless rerender

    const arr = [...prev];
    arr[i] = value;
    return arr;
  });
};

const handleChangeCol12 = (i, value) => {
  setEntriesCol12(prev => {
    const arr = [...prev];
    arr[i] = value === "" ? "" : Number(value);
    return arr;
  });
};
// useEffect(() => {
//   setEntriesCol12((prev) => {
//     const updated = [...prev];
//     updated[0] = interestapply === "Interestyes" ? 1 : 0;
//     return updated;
//   });
// }, [interestapply]);
  // const [myc, setMyc] = useState("Monthwise");
  // const [govt, setGovt] = useState("Federal");
  // const [formula, setFormula] = useState("F2A");
  // const [opt, setOpt] = React.useState("Mannualsubscription");
  // const [interestapply, setInterestapply] = React.useState("Interestyes");
  // const [sptype, setSptype] = React.useState("super"); 
  // const [tree, setTree] = useState([]); // this will store our table data
  // const [mtree, setMtree] = useState([]); // this will store our table data
  // const [fiscalOptions, setFiscalOptions] = useState([]);
  // const [selectedFiscalYear, setSelectedFiscalYear] = useState("");
  // // State to track user edits for Adjustincmt. Example: { "01.12.2002": 500 }
  // // const [manualAdjustments, setManualAdjustments] = useState({});
  // // const [manualAdjust, setmanualAdjust] = useState({});
  // const [manualAdjust, setmanualAdjust] = useState({});

const handlemanualAdjustChange = (dateKey, text) => {
  setmanualAdjust((prev) => ({
    ...prev,
    [dateKey]: text,
  }));
};
  const [resultRows, setResultRows] = useState([]);
  const [anothertree, setAnothertree] = useState([]); // this will store our table data
  // const [lpc, setLpc] = React.useState("LastPayDrawn");
  // const [selectedCol2Date, setSelectedCol2Date] = useState("");
  const [balstore, setBalstore] = useState([]);
  const [mintstore, setMintstore] = useState([]);
  const [sfyleft, sfyright] = selectedFiscalYear.split("-");
  const fdt = stdt(entriesCol2[0]);
  const mxdt = useMemo(() => maxdates(entriesCol2), [entriesCol2]);  
  const fsdt = (!fdt || fdt.length !== 10) ? fdt : fdt;
  const endt = (!mxdt || mxdt.length !== 10) ? mxdt : mxdt;
  const mnsmxdt = minusonemonth(endt);
  const fjy = joinYear(fsdt) || "1972-1973"; // fallback default
  const ofurdig = Number(fjy.slice(0, 4));
  let runningbal = 0;
  let smbal = 0;
  let crbal = 0;
  let drbal = 0;
  let instabal = 0;
  let sinsta = 0;
  let progbal = 0;
  let mint = 0;
  let balint = 0;
  let cbalint = 0;
  let bal = 0;  

    
  useEffect(() => {     
    const monthsArray = newmnths(fsdt, endt);
    const yearsSet = new Set();
    monthsArray.forEach((month) => {
      yearsSet.add(joinYear(month));       
  });
    const allFiscalYears = Array.from(yearsSet);
    setFiscalOptions(allFiscalYears);
    
    setSelectedFiscalYear(prev =>
        prev ? prev : allFiscalYears[0] || ""
        
      );  
  let totals = {}; 
  let mtotals = {}; 
  const fullCcr = [];
  const fullDdr = [];
  // const selectedMonths = [];  // default first month
  // const zsub = [];                      // default first subscription
  let fsubTotal = 0;  // cumulative sum
  // let mytotal = 0;
  // let fsubTotali = 0;  // cumulative sum+interest
  const slctdfdt = (`${"01"}.${"07"}.${sfyleft}`);
  const slctdedt = (`${"01"}.${"06"}.${(sfyright)}`); 
  const myfdt = myc === "SelectedYear" ? slctdfdt :fsdt;
  const myedt = myc === "SelectedYear" ? slctdedt : endt;
  const srchdtjune = (`${"01"}.${"06"}.${parseInt(sfyleft)}`);
  const srchdtjuly = (`${"01"}.${"07"}.${parseInt(sfyleft)}`);
  const finalsrchdt = selectedFiscalYear=== fjy ? srchdtjuly:srchdtjune;
  // (`${"01"}.${"06"}.${parseInt(rfurdig)}`
  const selstdt = srchdtjuly;
  const selendt = (`${"01"}.${"06"}.${parseInt(sfyright)}`);
  // const selendtlast = (`${"30"}.${"06"}.${parseInt(sfyright)}`);
  const selfsdt = myc === "SelectedYear" ? selstdt :  fsdt;
  const idxfsdt = monthsArray.indexOf(fsdt);//bigindex
  const idxendt = monthsArray.indexOf(endt);//bigindex
  const idxselstdt = monthsArray.indexOf(selstdt);//bigindex
  const idxselendt = idxselstdt + 11 //monthsArray.indexOf(selendt);//bigindex
  // const idxselendt = monthsArray.indexOf(selendt);//bigindex
  const bothidx = myc === "SelectedYear" ? idxselstdt :  idxfsdt;
  const stopmonth = myc === "SelectedYear" ? selendt :  endt;
  let stopidx = myc === "SelectedYear" ? idxselendt :  idxendt;
  
  // let stopidx = monthsArray.indexOf(stopmonth);
  if (stopidx === -1) stopidx = monthsArray.length - 1;
  // i < 24 → skip first 24
  const predxst= Number(idxselstdt);
  const subarray = [subgrd1,subgrd2,subgrd3,subgrd4,subgrd5,subgrd6,subgrd7,subgrd8,subgrd9,subgrd10,subgrd11,
          subgrd12,subgrd13,subgrd14,subgrd15,subgrd16,subgrd17,subgrd18,subgrd19,subgrd20,subgrd21,subgrd22];
// acc.length >= 12 → stop after 12 records (24–36)
 

const newTree  = monthsArray
       
      // .slice(bothidx,stopidx+1)
      .reduce((acc, month, i) => {
        
        const realIndex = idxfsdt + i;     
        const parts = month.split("."); // dd.mm.yyyy        
        const monthNum = Number(parts[1]); // 1-12
        const myear = Number(parts[2]);        
        const ymonth = monthNum < 7 ? monthNum + 6 : monthNum - 6;          
        const psg = getEffectiveValue(
            month,
            entriesCol2,
            entriesCol3
          ); 
        
        console.log(idxselendt)    
        console.log(idxendt)
    
    // // MATH UPDATE: Increment addition pool
        //updatedBasicPay = (updatedBasicPay + (Number(calculatedGradeChangeIncmt) || 0) + (Number(finalAnnualIncmt) || 0) + (Number(adjustmannualyinc) || 0));//-(Number(finalAnnualIncmt) || 0);
        // const manulasubs = Number(getEffectiveValue(month, entriesCol2, entriesCol4))|| 0;
        const manulasubs = getEffectiveValue(month, entriesCol2, entriesCol4);
        
        // Correct Excel serial for the current month
        const uninums = dateStrToExcelSerialrev(month);
        
        const monsubs = mysub(month,psg,dtlst) ; 

        // console.log(month)
        
        
        // const dor = myrectdt(month);
        // const dtor = new Date(dor);
        // const mdr = datetounixdays(dtor);        
        // const uninums = Number(mdr+25569);
        // const uninums = dateStrToExcelSerialrev(month);
        // Find effective prescribed date index
        const pidx = getDtlstIndex(uninums, dtlst);
        // Grade index
        const gradeIndex = (psg -1)
        const selectedGrade =
        Number.isInteger(gradeIndex) &&
        gradeIndex >= 0 &&
        gradeIndex < subarray.length
          ? subarray[gradeIndex]
          : null;

        // // Get subscription value
        //  const lkup =
        //   Array.isArray(selectedGrade) &&
        //   Number.isInteger(pidx) &&
        //   pidx >= 0 &&
        //   pidx < selectedGrade.length
        //     ? Number(selectedGrade[pidx]) || 0
        //     : 0;
         // Subscription amount
         const lkup =
            selectedGrade && pidx >= 0
              ? Number(selectedGrade[pidx]) || 0
              : 0;        
        
         const optsubs = opt==="Autosubscription" ? lkup :  Number(manulasubs) || 0;
         // Select subscription mode
        //  const optsubs =
        //     String(opt).trim() === "Autosubscription"
        //       ? lkup
        //       : Number(manulasubs) || 0;
        
         // const mychk = showCol3===true ? 12 : 100;
        // console.log(mychk);
        const myzero = manualAdjust[month] !== undefined ? manualAdjust[month] : 0; // Store raw input 
        const currentManualStr = manualAdjust[month] !== undefined ? manualAdjust[month] : String(myzero ?? "");
        const manualNumeric = parseFloat(currentManualStr) || 0;
        const monthlysubs = Number(optsubs + manualNumeric) //mysub(month,psg) ; 
        const mybvalue =  Number(secondRowVars[5]);  
        // console.log({
        //   month,
        //   dtlst,
        //   uninums,
        //   pidx,
        //   psg,
        //   lkup,
        //   optsubs
        // });

        if (ymonth === 1) {  
          progbal = 0;
          smbal = 0;
          sinsta = 0;
          crbal = 0;
          drbal = 0;
          instabal = 0;          
      }
        const insta =getEffectiveValue(month, entriesCol7, entriesCol8);
        sinsta = insta; 
        const ccr =getvalue(month, entriesCol9, entriesCol10); 
        const ddr =getvalue(month, entriesCol5, entriesCol6);  
        
        const optionint = getEffectiveValue(month, entriesCol11, entriesCol12);
        const openingbalance = secondRowVars[4] || 0; // Use 0 if undefined
                 
        bal =  monthlysubs  + insta + ccr - ddr ;         
        fsubTotal += bal  ;
        smbal += monthlysubs; 
        crbal += ccr;
        drbal += ddr;
        instabal += insta;  
        const getint = irate(month); 
        const myintst = interestapply==="Interestyes" ? 1 : 0;
         
        const intrate = getint *  myintst * optionint;
        
        const [fsub,fcr,fdr,finsta] = myc==="Yearwise" ? [smbal, crbal, drbal, instabal] : [monthlysubs, ccr, ddr, sinsta];        
        let interest = 0;
        balint = fsubTotal ;
        // fsubTotali = balint ;
        progbal += fsubTotal + mint + Number(openingbalance);       
        // progstore.push(progbal);
        balstore[idxfsdt + i] = fsubTotal;         
        // const progVal = progstore[idxfsdt + i];   
        // balstore.push(fsubTotal);
        // const balval = balstore[idxfsdt + i];  
        if (ymonth == 12 || month == mnsmxdt) {
            interest =  Math.round((Number((progbal)) / 12) * intrate);            
      } 
      // console.log(mnsmxdt)
        mint += interest;
        balint = fsubTotal +  mint;   
        // mintstore.push(mint);
        mintstore[idxfsdt + i]= mint;  
        
        
        if (myc === "Yearwise" && monthNum !== 6 && i !== monthsArray.length - 1) return acc; 

        // const crtdt = (new Date(month));
        // const lstday = new Date(crtdt.getFullYear(), crtdt.getMonth() + 1, 0);
        // const lastdayn = lstday.getDate();
               
        // const selendtlast = (`${lastdayn}.${monthNum}.${parseInt(myear)}`);
        // console.log((selendtlast))
        const lastdayn = new Date(myear, monthNum, 0).getDate();
        const dd = String(lastdayn).padStart(2, "0");
        const mm = String(monthNum).padStart(2, "0");
        const selendtlast = `${dd}.${mm}.${myear}`;
        const closingbalance = balint;
        const openbalance =
        acc.length === 0
          ? Number(openingbalance)
          : Number(acc[acc.length - 1].closingbalance) || 0;

          // console.log(openbalance)
        const row = {
            mydate: month, 
            endperiod: selendtlast,
            "manualAdjust": currentManualStr, // Bound to the TextInput
            openingbalance:Number(openbalance),//+ Number(fsub) + Number(interest)
            // myear: myear,
            // Month: Number(monthNum),
            //intrate !== "" && intrate != null ? `${Number(intrate*100).toFixed(3)}`: 0,Bal With Interest
            Subscription: Number(fsub),
            "Installments Credit": finsta,
            "LS Credit": fcr,
            "LS Debit": fdr,            
            Balance: Number(fsubTotal + Number(openingbalance) ),
            Interest: interest,
            "Progressive Balance": Number(progbal ),
            closingbalance: Number(balint + Number(openingbalance)),
            "InterestRate%": Number(fsub) > 0 && intrate !== "" && intrate != null ? `${(Number(intrate) * 100).toFixed(3)}`: 0,//`${Number(intrate*100).toFixed(2)}%`
            "Interest Rate":optionint,
          };
                
    if (Array.isArray(acc)) {
      acc.push(row);
    }
    Object.keys(row).slice(2).forEach(key => {
      if (typeof row[key] === "number") {
        totals[key] = (totals[key] || 0) + row[key];
      }
    });
    
    return acc; 
    
    },[]);
    
    setTree(newTree);

// setMtree(
//   newTree
const mtree = newTree
    .slice(bothidx, stopidx + 1)
    .map((month,i) => {
      
         const realIndex = idxfsdt + i;     
        
          const myidx = monthsArray.indexOf(finalsrchdt); 
          const widx = Number(myidx);
          const val = balstore[widx] || 0;
          const mintval = mintstore[widx] || 0;
          const mybalint = Number(val + mintval);
          const opbal = myc==="SelectedYear" ? val : 0;
          const opbalint = myc==="SelectedYear" ? mybalint  : 0;
          const opmint = myc==="SelectedYear" ? mintval : 0;
          secondRowVars[5] = opbal;
          secondRowVars[6] = opmint;  
          secondRowVars[7] = opbalint; 
      // console.log(bothidx)    
      // console.log(stopidx)
       const row = {
          // return {
          ...month,
          };
      
     Object.keys(row).slice(2).forEach(key => {
       if (typeof row[key] === "number") {
         mtotals[key] = (mtotals[key] || 0) + row[key];
      }
    });
  // });
    return row;
  });
 
mtree.push
({myear: "TOTAL",
   Month: "",
   ...mtotals});    

setMtree(mtree);
// setMtree(newTree);
}, [selectedFiscalYear, myc,opt,entriesCol2, entriesCol3,entriesCol4,entriesCol6,entriesCol8,entriesCol10,entriesCol11,entriesCol12,
  interestapply,manualAdjust,firstRowVars,secondRowVars,dtlst,subgrd1,
  subgrd2,
  subgrd3,
  subgrd4,
  subgrd5,
  subgrd6,
  subgrd7,
  subgrd8,
  subgrd9,
  subgrd10,
  subgrd11,
  subgrd12,
  subgrd13,
  subgrd14,
  subgrd15,
  subgrd16,
  subgrd17,
  subgrd18,
  subgrd19,
  subgrd20,
  subgrd21,
  subgrd22]);

const dynamicStyles = useMemo(() => StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: colors.background,
  },

  header: {
    backgroundColor: colors.headerBg,
    paddingTop: 50,
    paddingBottom: 10,
    paddingHorizontal: 15,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  headerTitle: {
    fontSize: 12,
    fontWeight: "bold",
    color: colors.headerText,
  },

  themeToggle: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },

  themeLabel: {
    color: colors.headerText,
    fontSize: 12,
  },

  scrollContent: {
    padding: 10,
    paddingBottom: 20,
  },

  card: {
    backgroundColor: colors.cardBg,
    borderRadius: 8,
    padding: 10,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },

  cardTitle: {
    fontSize: 12,
    fontWeight: "bold",
    color: colors.text,
    marginBottom: 10,
    borderBottomWidth: 2,
    borderBottomColor: isDarkMode ? "#FFD700" : "#0d4f0d",
    paddingBottom: 5,
  },

  pickerGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 5,
  },

  pickerWrapper: {
    flex: 1,
    minWidth: "18%",
    marginBottom: 5,
  },

  pickerLabel: {
    fontSize: 8,
    fontWeight: "bold",
    color: colors.text,
    marginBottom: 8,
  },

  picker: {
    backgroundColor: colors.inputBg,
    borderWidth: 1,
    borderColor: colors.inputBorder,
    borderRadius: 4,
    height: 30,
    overflow: "hidden",
    justifyContent: "center",
  },

  // INPUT TABLE
  
  inputTable: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 6,
    overflow: "hidden",
  },

  inputTableHeader: {
    flexDirection: "row",
    backgroundColor: isDarkMode ? "#1a5f1a" : "#66BB6A",
    borderBottomWidth: 1,
    borderBottomColor: isDarkMode ? "#FFD700" : "#0d4f0d",
  },

  inputTableHeaderCell: {
    minWidth: 35,
    paddingVertical: 3,
    paddingHorizontal: 2,
    fontSize: 8,
    fontWeight: "bold",
    color: isDarkMode ? "#FFD700" : "#0d4f0d",
    textAlign: "center",
    borderRightWidth: 1,
    borderRightColor: colors.border,
  },

  inputTableRow: {
    flexDirection: "row",
    borderTopColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
    height: 22,
    maxHeight: 22,
    width: "100%",
    overflow: "hidden",
  },

  inputTableLabel: {
    fontSize: 8,
    color: colors.text,
    borderRightColor: colors.border,
    backgroundColor: colors.tableRow,
    height: "100%",
    padding: 0,
    margin: 0,
    textAlignVertical: "center",
    includeFontPadding: false,
  },

  inputTableInput: {
    fontSize: 8,
    color: colors.text,
    borderRightColor: colors.border,
    backgroundColor: colors.inputBg,
    height: "100%",
    maxHeight: 25,
    padding: 0,
    margin: 0,
    textAlignVertical: "center",
    includeFontPadding: false,
  },

  readOnlyInput: {
    backgroundColor: colors.readOnlyBg,
    color: colors.textSecondary,
  },

  // ALL THREE MAIN TABLES

  table: {
    borderRadius: 6,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: colors.border,
    alignSelf: "flex-start",
  },

  tableHeader: {
    flexDirection: "row",
    backgroundColor: isDarkMode ? "#1a5f1a" : "#66BB6A",
    minHeight: 22,
    alignItems: "stretch",
  },

  tableHeaderCell: {
    flexGrow: 1,
    flexShrink: 0,
    flexBasis: 0,
    minWidth: 35,
    paddingVertical: 3,
    paddingHorizontal: 2,
    fontSize: 8,
    fontWeight: "bold",
    color: isDarkMode ? "#FFD700" : "#0d4f0d",
    textAlign: "center",
    textAlignVertical: "center",
    borderRightWidth: 1,
    borderRightColor: colors.border,
    includeFontPadding: false,
  },
  //   gradeLabel: {
  //   width: 75,
  //   minWidth: 75,
  //   height: 22,
  //   fontSize: 9,
  //   fontWeight: "bold",
  //   color: colors.text,
  //   backgroundColor: colors.tableRow,
  //   textAlign: "center",
  //   textAlignVertical: "center",
  //   includeFontPadding: false,
  //   paddingVertical: 0,
  //   paddingHorizontal: 2,
  //   borderRightWidth: 1,
  //   borderRightColor: colors.border,
  // },
  // tableRow: {
  //   flexDirection: "row",
  //   borderTopWidth: 1,
  //   borderTopColor: colors.border,
  //   height: 22,
  //   alignItems: "stretch",
  // },

  tableCell: {
    flexGrow: 1,
    flexShrink: 0,
    flexBasis: 0,
    minWidth: 35,
    height: 22,
    paddingVertical: 2,
    paddingHorizontal: 2,
    fontSize: 8,
    color: colors.text,
    textAlign: "center",
    textAlignVertical: "center",
    borderRightWidth: 1,
    borderRightColor: colors.border,
    backgroundColor: colors.tableRow,
    includeFontPadding: false,
  },

  tableInput: {
    flexGrow: 1,
    flexShrink: 0,
    flexBasis: 0,
    minWidth: 35,
    height: 22,
    paddingVertical: 0,
    paddingHorizontal: 2,
    fontSize: 8,
    color: colors.text,
    textAlign: "center",
    textAlignVertical: "center",
    borderRightWidth: 1,
    borderRightColor: colors.border,
    backgroundColor: colors.inputBg,
    includeFontPadding: false,
  },

  // EXTRA COLUMN STYLES

  dateColumn: {
    // minWidth: 80,
    // width: 80,
    // flexGrow: 0,
    // flexShrink: 0,
    width: 52,          // Reduced cell width
    minWidth: 52,
    height: 20,         // Reduced cell height
    fontSize: 8,
    paddingHorizontal: 1,
    paddingVertical: 0,
    marginHorizontal: 0,
    textAlign: "center",
    textAlignVertical: "center",
    includeFontPadding: false,
    borderWidth: 0.5,
    borderColor: "#999",
  },
   gradeLabel: {
      width: 52,          // Reduced label width
      minWidth: 52,
      height: 20,
      fontSize: 8,
      fontWeight: "bold",
      textAlign: "center",
      textAlignVertical: "center",
      includeFontPadding: false,
      paddingHorizontal: 0,
      paddingVertical: 0,
      color: "#000000",           // Black text for clear visibility
      backgroundColor: "#E0E0E0", // Light grey background
      borderWidth: 0.5,
      borderColor: "#777777",
      opacity: 1,
        },

    tableRow: {
      flexDirection: "row",
      alignItems: "center",
      height: 20,
    }, 
  numberColumn: {
    minWidth: 45,
    width: 45,
    flexGrow: 0,
    flexShrink: 0,
  },

  smallColumn: {
    minWidth: 45,
    width: 45,
    flexGrow: 0,
    flexShrink: 0,
  },

  amountColumn: {
    minWidth: 45,
    width: 45,
    flexGrow: 0,
    flexShrink: 0,
  },
  compactTreeRow: {
  flexDirection: "row",
  alignItems: "center",
  minHeight: 16,
  marginVertical: 0,
  paddingVertical: 0,
},

compactTreeCell: {
  width: 48,
  height: 16,
  fontSize: 8,
  lineHeight: 11,
  paddingHorizontal: 2,
  paddingVertical: 0,
  margin: 0,
  includeFontPadding: false,
  textAlign: "right",
  textAlignVertical: "center",
  borderRightWidth: 0.5,
  borderBottomWidth: 0.5,
  borderColor: "#CCCCCC",
},

compactTreeDate: {
  width: 58,
  textAlign: "left",
},

compactTreeHeader: {
  height: 19,
  fontSize: 8,
  fontWeight: "bold",
  paddingVertical: 0,
  includeFontPadding: false,
  textAlign: "center",
},

  treeScroll: {
    maxHeight: 2500,
  },

}), [colors, isDarkMode]);

// 1. Helper: Extract month (without leading zero) and 4-digit year from dd.mm.yyyy
const extractMonthAndYear = (dateStr) => {
  if (!dateStr) return { month: "", year: "" };
  const parts = dateStr.trim().split(/[./-]/);
  if (parts.length >= 3) {
    const rawMonth = parts[1] ? String(Number(parts[1])) : ""; // e.g., "07" -> "7"
    const rawYear = parts[2] ? parts[2].trim().slice(0, 4) : "";
    return {
      month: isNaN(Number(rawMonth)) ? "" : rawMonth,
      year: rawYear,
    };
  }
  return { month: "", year: "" };
};

// 2. Single date typed or edited manually in entriesCol2 -> syncs monthCol & yearCol
const handleChangeCol2 = (index, text) => {
  setEntriesCol2((prev) => {
    const updated = [...prev];
    updated[index] = text;
    return updated;
  });

  const { month, year } = extractMonthAndYear(text);
  {
    setMonthCol((prev) => {
      const updated = [...prev];
      updated[index] = month;
      return updated;
    });
  }
  {
    setYearCol((prev) => {
      const updated = [...prev];
      updated[index] = year;
      return updated;
    });
  }
};

// 3. Multi-row or single-row paste handler for entriesCol2
const handlePasteCol2 = (index, text) => {
  const existingVal = entriesCol2[index] || "";

  // Strip the pre-existing default date if React Native appended the paste onto it
  let cleanedText = text;
  if (
    existingVal &&
    cleanedText.startsWith(existingVal) &&
    /[\r\n\t]/.test(cleanedText) &&
    cleanedText.length > existingVal.length
  ) {
    cleanedText = cleanedText.slice(existingVal.length);
  }

  const pastedValues = cleanedText
    .split(/[\r\n\t]+/)
    .map((value) => value.trim())
    .filter((value) => value !== "");

  if (pastedValues.length > 1) {
    // Update entriesCol2 across rows
    setEntriesCol2((prev) => {
      const updated = [...prev];
      pastedValues.forEach((date, offset) => {
        const rowIndex = index + offset;
        if (rowIndex < updated.length) {
          updated[rowIndex] = date;
        }
      });
      return updated;
    });

    // Sync monthCol across rows
    setMonthCol((prevMonth) => {
      const updatedMonth = [...prevMonth];
      pastedValues.forEach((date, offset) => {
        const rowIndex = index + offset;
        if (rowIndex < updatedMonth.length) {
          const { month } = extractMonthAndYear(date);
          if (month) updatedMonth[rowIndex] = month;
        }
      });
      return updatedMonth;
    });

    // Sync yearCol across rows
    setYearCol((prevYear) => {
      const updatedYear = [...prevYear];
      pastedValues.forEach((date, offset) => {
        const rowIndex = index + offset;
        if (rowIndex < updatedYear.length) {
          const { year } = extractMonthAndYear(date);
          if (year) updatedYear[rowIndex] = year;
        }
      });
      return updatedYear;
    });
  } else {
    // Single date typed or pasted
    const cleanSingle = pastedValues[0] ?? "";
    handleChangeCol2(index, cleanSingle);
  }
};

// Editing month and year keeps entriesCol2 synchronized.
// Avoid nesting a setState call inside another updater.
const handleMonthChange = (index, text) => {
  const cleanMonth = text.replace(/[^0-9]/g, "").slice(0, 2);
  setMonthCol(prev => {
    const next = [...prev];
    next[index] = cleanMonth;
    return next;
  });
  const year = String(yearCol[index] ?? "");
  if (cleanMonth && year.length === 4 && Number(cleanMonth) >= 1 && Number(cleanMonth) <= 12) {
    const date = `01.${cleanMonth.padStart(2, "0")}.${year}`;
    setEntriesCol2(prev => {
      const next = [...prev];
      next[index] = date;
      return next;
    });
  }
};

const handleYearChange = (index, text) => {
  const cleanYear = text.replace(/[^0-9]/g, "").slice(0, 4);
  setYearCol(prev => {
    const next = [...prev];
    next[index] = cleanYear;
    return next;
  });
  const month = String(monthCol[index] ?? "");
  if (month && cleanYear.length === 4 && Number(month) >= 1 && Number(month) <= 12) {
    const date = `01.${month.padStart(2, "0")}.${cleanYear}`;
    setEntriesCol2(prev => {
      const next = [...prev];
      next[index] = date;
      return next;
    });
  }
};


 const updateGrade = (index, text, setGrade, setSubGrade) => {

  // Update editable grade
  setGrade(prev => {
    const updated = [...prev];
    updated[index] = text;
    return updated;
  });

  // Update numeric grade
  setSubGrade(prev => {
    const updated = [...prev];
    updated[index] = Number(text) || 0;
    return updated;
  });

};
// 3. Place this configuration inside the component, after the hooks and
//    before return(), or directly before the relevant JSX in the component.
const gradeRows = [
  { id: 1, values: grd1, setGrade: setGrd1, setSubGrade: setSubgrd1 },
  { id: 2, values: grd2, setGrade: setGrd2, setSubGrade: setSubgrd2 },
  { id: 3, values: grd3, setGrade: setGrd3, setSubGrade: setSubgrd3 },
  { id: 4, values: grd4, setGrade: setGrd4, setSubGrade: setSubgrd4 },
  { id: 5, values: grd5, setGrade: setGrd5, setSubGrade: setSubgrd5 },
  { id: 6, values: grd6, setGrade: setGrd6, setSubGrade: setSubgrd6 },
  { id: 7, values: grd7, setGrade: setGrd7, setSubGrade: setSubgrd7 },
  { id: 8, values: grd8, setGrade: setGrd8, setSubGrade: setSubgrd8 },
  { id: 9, values: grd9, setGrade: setGrd9, setSubGrade: setSubgrd9 },
  { id: 10, values: grd10, setGrade: setGrd10, setSubGrade: setSubgrd10 },
  { id: 11, values: grd11, setGrade: setGrd11, setSubGrade: setSubgrd11 },
  { id: 12, values: grd12, setGrade: setGrd12, setSubGrade: setSubgrd12 },
  { id: 13, values: grd13, setGrade: setGrd13, setSubGrade: setSubgrd13 },
  { id: 14, values: grd14, setGrade: setGrd14, setSubGrade: setSubgrd14 },
  { id: 15, values: grd15, setGrade: setGrd15, setSubGrade: setSubgrd15 },
  { id: 16, values: grd16, setGrade: setGrd16, setSubGrade: setSubgrd16 },
  { id: 17, values: grd17, setGrade: setGrd17, setSubGrade: setSubgrd17 },
  { id: 18, values: grd18, setGrade: setGrd18, setSubGrade: setSubgrd18 },
  { id: 19, values: grd19, setGrade: setGrd19, setSubGrade: setSubgrd19 },
  { id: 20, values: grd20, setGrade: setGrd20, setSubGrade: setSubgrd20 },
  { id: 21, values: grd21, setGrade: setGrd21, setSubGrade: setSubgrd21 },
  { id: 22, values: grd22, setGrade: setGrd22, setSubGrade: setSubgrd22 },
];

// Identify grades mentioned in entriesCol3
const usedGrades = useMemo(() => {
  return new Set(
    entriesCol3
      .map(value => Number(value))
      .filter(value =>
        Number.isInteger(value) &&
        value >= 1 &&
        value <= 22
      )
  );
}, [entriesCol3]);

// Show only used grades unless expanded
const visibleGradeRows = showAllGrades
  ? gradeRows
  : gradeRows.filter(row => usedGrades.has(row.id));

const generateGPFundPDF = async () => {
  try {
    if (!Array.isArray(mtree) || mtree.length === 0) {
      Alert.alert("No Data", "Calculation Tree is empty.");
      return;
    }

    // Protect HTML against special characters
    const escapeHTML = (value) =>
      String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");

    // Format amounts as 1,234.00
    const formatAmount = (value) => {
      const n = Number(
        String(value ?? 0).replace(/,/g, "")
      );

      return Number.isFinite(n)
        ? n.toLocaleString("en-US", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })
        : "0.00";
    };

    // Map the existing Calculation Tree to PDF rows
    const statementRows = mtree.map((row) => ({
      startDate: row.mydate ?? "",
      endDate: row.endperiod ?? "",
      opening: row.openingbalance ?? 0,
      subscription: row.Subscription ?? 0,
      recovery: row["Installments Credit"] ?? 0,
      adjustments: row["LS Credit"] ?? 0,
      advance: row["LS Debit"] ?? 0,
      interest: row.Interest ?? 0,
      closing: row.closingbalance ?? 0,
    }));

    // Create HTML table rows
    const tableRowsHTML = statementRows.map((row) => `
      <tr>
        <td class="date">${escapeHTML(row.startDate)}</td>
        <td class="date">${escapeHTML(row.endDate)}</td>
        <td>${formatAmount(row.opening)}</td>
        <td>${formatAmount(row.subscription)}</td>
        <td>${formatAmount(row.recovery)}</td>
        <td>${formatAmount(row.adjustments)}</td>
        <td>${formatAmount(row.advance)}</td>
        <td>${formatAmount(row.interest)}</td>
        <td>${formatAmount(row.closing)}</td>
      </tr>
    `).join("");

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8" />
        <style>
          @page {
            size: A4 landscape;
            margin: 10mm;
          }

          body {
            font-family: Arial, sans-serif;
            margin: 0;
            color: #111;
          }

          h2 {
            text-align: center;
            font-size: 15px;
            margin: 0 0 4px;
          }

          .subtitle {
            text-align: center;
            font-size: 10px;
            margin-bottom: 12px;
          }

          table {
            border-collapse: collapse;
            width: 100%;
            table-layout: fixed;
            font-size: 9px;
          }

          thead {
            display: table-header-group;
          }

          th, td {
            border: 1px solid #555;
            padding: 4px 3px;
            text-align: right;
            vertical-align: middle;
          }

          th {
            background: #e8e8e8;
            text-align: center;
            font-weight: bold;
            line-height: 1.25;
          }

          tr {
            page-break-inside: avoid;
          }

          td.date {
            text-align: center;
            white-space: nowrap;
          }

          tbody tr:nth-child(even) {
            background: #f8f8f8;
          }

          .date-col { width: 11%; }
          .opening-col { width: 12%; }
          .subs-col { width: 12%; }
          .recovery-col { width: 12%; }
          .adjust-col { width: 10%; }
          .advance-col { width: 10%; }
          .interest-col { width: 10%; }
          .closing-col { width: 12%; }
        </style>
      </head>

      <body>
        <h2>GP FUND STATEMENT</h2>

        <div class="subtitle">
          ${escapeHTML(myc)} Calculation
        </div>

        <table>
          <thead>
            <tr>
              <th class="date-col">Start<br/>Date</th>
              <th class="date-col">End<br/>Date</th>
              <th class="opening-col">Opening<br/>Balance</th>
              <th class="subs-col">Monthly<br/>Subscription</th>
              <th class="recovery-col">Rec. of<br/>Temp Advance</th>
              <th class="adjust-col">Adjustments</th>
              <th class="advance-col">Advance</th>
              <th class="interest-col">Interest<br/>Applied</th>
              <th class="closing-col">Closing<br/>Balance</th>
            </tr>
          </thead>

          <tbody>
            ${tableRowsHTML}
          </tbody>
        </table>
      </body>
      </html>
    `;

    // Web: open browser print/save-to-PDF dialog
    if (Platform.OS === "web") {
      await Print.printAsync({ html });
      return;
    }

    // Android / iOS: generate PDF
    const { uri } = await Print.printToFileAsync({
      html,
      orientation: Print.Orientation.landscape,
    });

    // Open native share/save dialog
    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(uri, {
        mimeType: "application/pdf",
        dialogTitle: "Save GP Fund Statement",
        UTI: "com.adobe.pdf",
      });
    } else {
      Alert.alert("PDF Created", `File location: ${uri}`);
    }

  } catch (error) {
    console.error("PDF Generation Error:", error);

    Alert.alert(
      "PDF Error",
      error?.message || "Unable to generate the PDF."
    );
  }
};
return (
  <View style={dynamicStyles.container}>
    <StatusBar style={isDarkMode ? "light" : "dark"} />

    <View style={dynamicStyles.header}>
      <Text style={dynamicStyles.headerTitle}>GPFund Calculator</Text>
      <View style={dynamicStyles.themeToggle}>
        <Text style={dynamicStyles.themeLabel}>☀️</Text>
        <Switch
          value={isDarkMode}
          onValueChange={setIsDarkMode}
          trackColor={{ false: "#2d5a2d", true: "#FFD700" }}
          thumbColor={isDarkMode ? "#FFD700" : "#0d4f0d"}
        />
        <Text style={dynamicStyles.themeLabel}>🌙</Text>
      </View>
    </View>

    <ScrollView
      style={{ flex: 1 }}
      contentContainerStyle={dynamicStyles.scrollContent}
      showsVerticalScrollIndicator={true}
    >
      <View style={dynamicStyles.card}>
        <Text style={dynamicStyles.cardTitle}>Prescribed Dates & Grades</Text>
      
{/* MAIN BUTTON - HIDE / SHOW DATES AND GRADES */}
<TouchableOpacity
  onPress={() => setShowDateGradeChart(prev => !prev)}
  style={{
    backgroundColor: "#007bff",
    paddingHorizontal: 12,
    height: 26,
    borderRadius: 4,
    alignSelf: "flex-start",
    justifyContent: "center",
    marginBottom: 4,
  }}
>
  <Text
    style={{
      color: "#FFFFFF",
      fontSize: 9,
      fontWeight: "bold",
    }}
  >
    {showDateGradeChart
      ? "− Hide Prescribed Dates & Grades"
      : "+ Show Prescribed Dates & Grades"}
  </Text>
</TouchableOpacity>

{/* ENTIRE PRESCRIBED DATE AND GRADE SECTION */}
{showDateGradeChart && (
  <View>

    {/* Remarks above Date and Grade Rows */}
    <Text
      style={{
        fontSize: 8,
        color: colors.textSecondary,
        fontStyle: "italic",
        marginLeft: 10,
        marginBottom: 5,
        lineHeight: 12,
      }}
    >
      Note: The prescribed dates are editable in chronological order,
      but must not be earlier than the previous date or later than
      the next date. Subscription rates are also editable.
    </Text>

    {/* DATE AND GRADE CHART */}
    <View style={{ marginBottom: 8 }}>

      {/* SHOW / HIDE GRADE BUTTONS */}
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 8,
          marginBottom: 5,
          paddingHorizontal: 10,
        }}
      >
        <TouchableOpacity
          onPress={() => setShowGrades(prev => !prev)}
          style={{
            backgroundColor: "#007bff",
            paddingHorizontal: 10,
            height: 25,
            borderRadius: 4,
            justifyContent: "center",
          }}
        >
          <Text
            style={{
              color: "#fff",
              fontSize: 9,
              fontWeight: "bold",
            }}
          >
            {showGrades ? "Hide Grades" : "Show Grades"}
          </Text>
        </TouchableOpacity>

        {showGrades && (
          <TouchableOpacity
            onPress={() => setShowAllGrades(prev => !prev)}
            style={{
              backgroundColor: "#198754",
              width: 26,
              height: 25,
              borderRadius: 4,
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <Text
              style={{
                color: "#fff",
                fontSize: 16,
                fontWeight: "bold",
              }}
            >
              {showAllGrades ? "−" : "+"}
            </Text>
          </TouchableOpacity>
        )}

        <Text
          style={{
            color: colors.textSecondary,
            fontSize: 8,
          }}
        >
          {showGrades
            ? showAllGrades
              ? "All 22 grades"
              : `${usedGrades.size} selected grade(s)`
            : "Dates only"}
        </Text>
      </View>

      {/* DATE ROW AND FILTERED GRADE ROWS */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={true}
        style={{
          paddingHorizontal: 10,
          marginBottom: 4,
        }}
      >
        <View>

          {/* DATE ROW */}
          <View style={dynamicStyles.tableRow}>
            <Text style={dynamicStyles.gradeLabel}>
              Date
            </Text>

            {firstRowVars.map((val, c) => (
              <TextInput
                key={`date-${c}`}
                value={String(val ?? "")}
                keyboardType="default"
                maxLength={10}
                onChangeText={(text) => {
                  setFirstRowVars(prev => {
                    const updated = [...prev];
                    updated[c] = text;
                    return updated;
                  });
                }}
                style={[
                  dynamicStyles.tableInput,
                  dynamicStyles.dateColumn,
                ]}
              />
            ))}
          </View>

          {/* GRADE ROWS */}
          {showGrades && visibleGradeRows.map(row => (
            <View
              key={`grade-row-${row.id}`}
              style={dynamicStyles.tableRow}
            >
              <Text style={dynamicStyles.gradeLabel}>
                {`Grade ${row.id}`}
              </Text>

              {row.values.map((val, c) => (
                <TextInput
                  key={`grade-${row.id}-cell-${c}`}
                  value={String(val ?? "")}
                  keyboardType="numeric"
                  onChangeText={(text) =>
                    updateGrade(
                      c,
                      text,
                      row.setGrade,
                      row.setSubGrade
                    )
                  }
                      style={[
                        dynamicStyles.tableInput,
                        dynamicStyles.dateColumn,
                      ]}
                    />
                  ))}
                </View>
              ))}

                </View>
              </ScrollView>

            </View>
          </View>
          )}

          </View>
          {/* Calculation Tree Card (with Monthwise Picker & secondRowVars side-by-side at the top) */}
          <View style={dynamicStyles.card}>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 8,
                marginBottom: 8,
              }}
            >
              {/* 1. Monthwise / Yearwise / SelectedYear Picker (Replaced "Calculation Tree" title) */}
              <View
                style={{
                  width: 120,
                  height: 40,
                  borderWidth: 1,
                  borderColor: colors.border,
                  borderRadius: 4,
                  justifyContent: "center",
                  overflow: "hidden",
                }}
              >
                  <Picker
                  selectedValue={myc}
                  onValueChange={(v) => setMyc(v)}
                  style={{
                    height: 40,
                    width: 132,
                    marginLeft: -6,
                    transform: [{ scaleX: 0.9 }, { scaleY: 0.9 }],
                  }}
                >
                  <Picker.Item label="Yearwise" value="Yearwise" style={{ fontSize: 11 }} />
                  <Picker.Item label="Monthwise" value="Monthwise" style={{ fontSize: 11 }} />
                  <Picker.Item label="SelectedYear" value="SelectedYear" style={{ fontSize: 11 }} />
                </Picker>
              </View>
               <TouchableOpacity
                onPress={() => setFreezeTree(prev => !prev)}
                style={{
                  backgroundColor: freezeTree ? "#DC3545" : "#198754",
                  paddingHorizontal: 10,
                  height: 28,
                  borderRadius: 4,
                  justifyContent: "center",
                  alignItems: "center",
                  marginHorizontal: 4,
                }}
              >
                <Text
                  style={{
                    color: "#FFFFFF",
                    fontSize: 9,
                    fontWeight: "bold",
                  }}
                >
                  {freezeTree ? "Unfreeze Panes" : "Freeze Panes"}
                </Text>
              </TouchableOpacity>
                {/* GENERATE GP FUND STATEMENT PDF */}
              <TouchableOpacity
                onPress={generateGPFundPDF}
                style={{
                  height: 32,
                  paddingHorizontal: 12,
                  backgroundColor: "#087f46",
                  borderRadius: 4,
                  justifyContent: "center",
                  alignItems: "center",
                  marginHorizontal: 4,
                }}
              >
                <Text
                  style={{
                    color: "#FFFFFF",
                    fontSize: 10,
                    fontWeight: "bold",
                  }}
                >
                  Generate PDF
                </Text>
              </TouchableOpacity>
              {/* 2. secondRowVars Table Placed Adjacent to the Picker */}
              <ScrollView horizontal showsHorizontalScrollIndicator={true} style={{ flex: 1 }}>
                <View style={dynamicStyles.table}>
                  <View style={dynamicStyles.tableHeader}>
                    {[
                      "",
                      "",
                      "",
                      "",
                      "OpeningBal",
                      "BalPreviousYear",
                      "Interest",
                      "BalwithInt.",
                      "",
                      "",
                      "",
                    ].map((h, i) => (
                      <Text
                        key={`summary-header-${i}`}
                        style={[dynamicStyles.tableHeaderCell, { minWidth: 35, fontSize: 8 }]}
                      >
                        {h}
                      </Text>
                    ))}
                  </View>

                  <View style={dynamicStyles.tableRow}>
                    {secondRowVars.map((val, c) => (
                      <TextInput
                        key={`second-row-${c}`}
                        value={String(val ?? "")}
                        onChangeText={(text) => {
                          const newSecond = [...secondRowVars];
                          newSecond[c] = text;
                          setSecondRowVars(newSecond);
                        }}
                        style={[dynamicStyles.tableInput, dynamicStyles.smallColumn]}
                      />
                    ))}
                  </View>
                </View>
              </ScrollView>
            </View>


            {/* Main Calculation Tree Table */}
            
      {/* MAIN CALCULATION TREE - FIXED HEIGHT WITH FROZEN HEADERS */}

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={true}
        nestedScrollEnabled={true}
        style={{ flexGrow: 0, marginBottom: 2 }}
      >
        <View style={dynamicStyles.table}>

          {/* FROZEN COLUMN HEADINGS */}
          <View style={dynamicStyles.tableHeader}>

            <View
            style={{
              width: 90,
              height: 28,
              backgroundColor: "#E8F5E9", // Light green background
              borderWidth: 1,
              borderColor: "#228B22",
              borderRadius: 4,
              justifyContent: "center",
              overflow: "hidden",
            }}
          >
            <Picker
              selectedValue={selectedFiscalYear}
              onValueChange={setSelectedFiscalYear}
              style={{
                width: 90,
                height: 28,
                color: "#000000", // Black selected fiscal year
                backgroundColor: "transparent",
                fontSize: 10,
              }}
              dropdownIconColor="#000000"
            >
              {fiscalOptions.map((fy) => (
                <Picker.Item
                  key={fy}
                  label={String(fy)}
                  value={fy}
                  color="#000000"
                  style={{ fontSize: 10 }}
                />
              ))}
            </Picker>
          </View>

            {[
              ["endperiod", "End Date"],
              ["manualAdjust", "Adjust"],
              ["openingbalance", "Opening Bal"],
              ["Subscription", "Subscription"],
              ["Installments Credit", "Inst. Credit"],
              ["LS Credit", "LS Credit"],
              ["LS Debit", "LS Debit"],
              ["Balance", "Balance"],
              ["Interest", "Interest"],
              ["Progressive Balance", "Progressive Bal"],
              ["closingbalance", "Closing Bal"],
              ["InterestRate%", "Interest %"],
            ].map(([key, label]) => (
              <Text
                key={`header-${key}`}
                style={[
                  dynamicStyles.tableHeaderCell,
                  {
                    width: key === "endperiod" ? 90 : 85,
                    minWidth: key === "endperiod" ? 90 : 85,
                    flexGrow: 0,
                    flexShrink: 0,
                    flexBasis: "auto",
                    fontSize: 8,
                    height: 28,
                    paddingVertical: 0,
                    textAlignVertical: "center",
                  }
                ]}
              >
                {label}
              </Text>
            ))}

          </View>

                  {/* ONLY DATA ROWS SCROLL VERTICALLY */}
                  <ScrollView
                    ref={treeScrollRef}
                    nestedScrollEnabled={true}
                    showsVerticalScrollIndicator={freezeTree}
                    scrollEnabled={freezeTree}
                    style={{
                      height: freezeTree
                        ? Math.min(mtree?.length ?? 0, 12) * 20
                        : undefined,

                      maxHeight: freezeTree ? 240 : undefined,
                      flexGrow: 0,
                    }}
                    onContentSizeChange={() => {
                      if (freezeTree) {
                        treeScrollRef.current?.scrollToEnd({
                          animated: false,
                        });
                      }
                    }}
                  >
            {mtree?.length > 0 ? (
              mtree.map((row, i) => (
                <View
                  key={`mtree-${i}`}
                  style={{
                    flexDirection: "row",
                    height: 20,
                    backgroundColor:
                      i % 2 === 0
                        ? colors.tableRow
                        : colors.tableRowAlt,
                  }}
                >
                  {[
                    "mydate",
                    "endperiod",
                    "manualAdjust",
                    "openingbalance",
                    "Subscription",
                    "Installments Credit",
                    "LS Credit",
                    "LS Debit",
                    "Balance",
                    "Interest",
                    "Progressive Balance",
                    "closingbalance",
                    "InterestRate%",
                  ].map((key) => {

                    const value = row[key];

                    const cellWidth =
                      key === "mydate" ||
                      key === "endperiod"
                        ? 90
                        : 85;

                    if (key === "manualAdjust") {
                      const liveValue =
                        manualAdjust[row.mydate] !== undefined
                          ? manualAdjust[row.mydate]
                          : value;

                return (
                  <TextInput
                    key={`${i}-${key}`}
                    keyboardType="numbers-and-punctuation"
                    value={String(liveValue ?? "")}
                    onChangeText={(text) => {
                      setmanualAdjust(prev => ({
                        ...prev,
                        [row.mydate]: text,
                      }));
                    }}
                    style={[
                      dynamicStyles.tableInput,
                      {
                        width: cellWidth,
                        minWidth: cellWidth,
                        flexGrow: 0,
                        flexShrink: 0,
                        flexBasis: "auto",
                        height: 20,
                        fontSize: 8,
                        padding: 0,
                        textAlign: "center",
                        color: colors.text,
                      }
                    ]}
                  />
                );
              }

              return (
                <Text
                  key={`${i}-${key}`}
                  numberOfLines={1}
                  style={[
                    dynamicStyles.tableCell,
                    {
                      width: cellWidth,
                      minWidth: cellWidth,
                      flexGrow: 0,
                      flexShrink: 0,
                      flexBasis: "auto",
                      height: 20,
                      fontSize: 8,
                      paddingVertical: 0,
                      paddingHorizontal: 2,
                      textAlign: "center",
                    }
                  ]}
                >
                  {String(value ?? "")}
                </Text>
              );
            })}
          </View>
                ))
              ) : (
                <Text
                  style={{
                    color: colors.textSecondary,
                    fontSize: 9,
                    padding: 10,
                  }}
                >
                  No calculation data available
                </Text>
              )}
            </ScrollView>

          </View>
        </ScrollView>

            
            {/* <View style={dynamicStyles.card}> */}
              {/* Remarks above label */}
            <Text
              style={{
                fontSize: 8,
                color: colors.textSecondary,
                fontStyle: "italic",
                marginLeft: 10,
                marginBottom: 5,
                lineHeight: 12,
              }}
            >
              Note: All dates must be in dd.mm.yyyy format. Dates and rates can only be typed in all columns except date column in which dates typed and pasted both.
              by pressing blue button separate columns for month and year would also be available.
              and from mannualAdjust column subscriptions of any period may be adjusted. 
              
            </Text>
          
            {/* Subscription and interest controls above data entries */}
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "flex-start", // Keeps all three packed tightly to the left
          gap: 5, // Compact spacing between controls
          marginBottom: 5,
          // justifyContent: "space-between",
          // width: "100%",
          // marginBottom: 8,
        }}
      >
        
        
        
        {/* 1. Subscription Option Picker */}
        
        <View
        
          style={{
            width: 140, // Compact picker width
            // flex: 1,
            borderWidth: 1,
            borderColor: colors.border,
            borderRadius: 4,
            height: 34,
            justifyContent: "center",
            marginRight: 4,
            overflow: "hidden",
          }}
        >
          
          <Picker
            selectedValue={opt}
            onValueChange={(itemValue) => setOpt(itemValue)}
            // style={{ height: 34, width: "100%" }}
            style={{ height: 34, width: "100%", transform: [{ scaleX: 0.96 }, { scaleY: 0.9 }] }}
            itemStyle={{ fontSize: 11 }}
          >
            <Picker.Item label="Mannualsubscription" value="Mannualsubscription" />
            <Picker.Item label="Autosubscription" value="Autosubscription" />
          </Picker>
        </View>

        {/* 2. Interest Apply Picker */}
        <View
          style={{
            width: 140, // Compact picker width
            // flex: 1,
            borderWidth: 1,
            borderColor: colors.border,
            borderRadius: 4,
            height: 34,
            justifyContent: "center",
            marginRight: 4,
            overflow: "hidden",
          }}
        >
          <Picker
            selectedValue={interestapply}
            onValueChange={(itemValue) => setInterestapply(itemValue)}
            // style={{ height: 34, width: "100%" }}
            style={{ height: 34, width: "100%", transform: [{ scaleX: 0.9 }, { scaleY: 0.9 }] }}
            itemStyle={{ fontSize: 11 }}
          >
            <Picker.Item label="Interestyes" value="Interestyes" />
            <Picker.Item label="Interestno" value="Interestno" />
          </Picker>
        </View>  
        {/* 4. Show / Hide Dates Column Button */}
        <TouchableOpacity
          onPress={() => setShowCol2((prev) => !prev)}
          style={{
            height: 34,
            paddingHorizontal: 8,
            backgroundColor: showCol2 ? "#6c757d" : "#007bff",
            borderRadius: 4,
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          
          <Text style={{ color: "#fff", fontSize: 9, fontWeight: "bold", textAlign: "center" }}>
            {showCol2 ? "Insert or Paste Dates in Single column" : "Insert Months & Years in Separate columns"}
          </Text>
        </TouchableOpacity>

        
      </View>      

            {/* <Text style={dynamicStyles.cardTitle}>Data Entry Matrix</Text> */}
            <ScrollView horizontal showsHorizontalScrollIndicator={true}>
              <View style={dynamicStyles.table}>
                <View style={[dynamicStyles.tableHeader, { backgroundColor: "blue" }]}>
                  {[
                    "Subs @",
                    ...(showCol2 ?  []:["Month-"] ), // Hides "monthss" header when showCol2 is true
                    ...(showCol2 ?  []:["Year-yyyy"] ),
                    ...(showCol2 ? ["Date-dd.mm.yyyy"] : []), // Hides "Date" header when showCol2 is false
                    ...(opt === "Autosubscription" ? ["Grade"] : []), // Shows "Grade" ONLY when opt is "Autosubscription"
                    ...(opt !== "Autosubscription" ? ["Subs"] : []),  // Shows "Subs" ONLY when opt is not "Autosubscription"
                    "Date of Advance",
                    "Amt of Advance",
                    "Recovery Date",
                    "Recovery Amt",
                    "Date of Adjustment",   //...(showCol3 ?  ["Date of Adjustment"]:[] ),
                    "Amt of Adjustment",    //...(showCol3 ?  ["Amt of Adjustment"]:[] ),
                    "Interest Date",
                    "Int Yes-1-No-0",
                  ].map((h, i) => (
                    <Text
                      key={`data-header-${i}`}
                      style={[
                        dynamicStyles.tableHeaderCell,
                        { minWidth: 35, color: "white", textAlign: "center", fontSize: 6 },
                      ]}
                    >
                      {h}
                    </Text>
                  ))}
                </View>

                {leftLabels.map((l, i) => (
                  <View key={i} style={[dynamicStyles.tableRow, { alignItems: "center" }]}>
                    <Text style={[dynamicStyles.tableCell, { minWidth: 35, fontSize: 8 }]}>{l}</Text>
                  {!showCol2 && (
                    <>
                    <TextInput
                      value={String(monthCol[i] ?? "")}
                      keyboardType="numeric"
                      maxLength={2}
                      // multiline={true}
                      numberOfLines={1}
                      autoComplete="off"
                      importantForAutofill="no"
                      selectTextOnFocus={true} 
                      onChangeText={(text) => handleMonthChange(i, text)}
                      // style={[dynamicStyles.tableInput, { minWidth: 35, fontSize: 8 }]}
                      style={[dynamicStyles.tableInput, dynamicStyles.smallColumn]}
                    />
                    
                  
                    <TextInput
                      value={String(yearCol[i] ?? "")}
                      keyboardType="numeric"
                      maxLength={4}
                      // multiline={true}
                      numberOfLines={1}
                      autoComplete="off"
                      importantForAutofill="no"
                      selectTextOnFocus={true} 
                      onChangeText={(text) => handleYearChange(i, text)}
                      // style={[dynamicStyles.tableInput, { minWidth: 35, fontSize: 8 }]}
                      style={[dynamicStyles.tableInput, dynamicStyles.smallColumn]}
                    />   
                    </>
                    )}
                    {/* Toggles visibility with the button above while staying active in state */}
                    {showCol2 && (
                      <TextInput
                        value={String(entriesCol2[i] ?? "")}
                        keyboardType="default"
                        // maxLength={400}
                        multiline={true}
                        numberOfLines={1}
                        autoComplete="off"
                        importantForAutofill="no"
                        // selectTextOnFocus={true}
                        onChangeText={(text) => handlePasteCol2(i, text)}
                        style={[dynamicStyles.tableInput, dynamicStyles.dateColumn]}
                        
                      />
                    )}
                    {/* Shows Grade input ONLY when opt === "Autosubscription" */}
                    {opt === "Autosubscription" && (
                    <TextInput
                      keyboardType="numeric"
                      value={String(entriesCol3[i] ?? "")}
                      onChangeText={(text) => handleChangeCol3(i, text)}
                      // style={[dynamicStyles.tableInput, { minWidth: 35, fontSize: 8 }]}
                      style={[dynamicStyles.tableInput, dynamicStyles.smallColumn]}
                    />
                    )}
                  {opt !== "Autosubscription" && ( 
                    <TextInput
                      keyboardType="numeric"
                      value={String(entriesCol4[i] ?? "")}
                      onChangeText={(text) => handleChangeCol4(i, text)}
                      // style={[dynamicStyles.tableInput, { minWidth: 35, fontSize: 8 }]}
                      style={[dynamicStyles.tableInput, dynamicStyles.smallColumn]}
                    />
                    )}
                    <TextInput
                      value={String(entriesCol5[i] ?? "")}
                      maxLength={10}
                      onChangeText={(text) => handleChangeCol5(i, text)}
                      // style={[dynamicStyles.tableInput, { minWidth: 35, fontSize: 8 }]}
                      style={[dynamicStyles.tableInput, dynamicStyles.smallColumn]}
                    />
                    <TextInput
                      keyboardType="numbers-and-punctuation"
                      value={String(entriesCol6[i] ?? "")}
                      onChangeText={(text) => handleChangeCol6(i, text)}
                      // style={[dynamicStyles.tableInput, { minWidth: 35, fontSize: 8 }]}
                      style={[dynamicStyles.tableInput, dynamicStyles.smallColumn]}
                    />
                    <TextInput
                      value={String(entriesCol7[i] ?? "")}
                      maxLength={10}
                      onChangeText={(text) => handleChangeCol7(i, text)}
                      // style={[dynamicStyles.tableInput, { minWidth: 35, fontSize: 8 }]}
                      style={[dynamicStyles.tableInput, dynamicStyles.smallColumn]}
                    />
                    <TextInput
                      keyboardType="numeric"
                      value={String(entriesCol8[i] ?? "")}
                      onChangeText={(text) => handleChangeCol8(i, text)}
                      // style={[dynamicStyles.tableInput, { minWidth: 35, fontSize: 8 }]}
                      style={[dynamicStyles.tableInput, dynamicStyles.smallColumn]}
                    />
                    <TextInput
                      value={String(entriesCol9[i] ?? "")}
                      maxLength={10}
                      onChangeText={(text) => handleChangeCol9(i, text)}
                      // style={[dynamicStyles.tableInput, { minWidth: 35, fontSize: 8 }]}
                      style={[dynamicStyles.tableInput, dynamicStyles.smallColumn]}
                    />
                    <TextInput
                      keyboardType="numeric"
                      value={String(entriesCol10[i] ?? "")}
                      onChangeText={(text) => handleChangeCol10(i, text)}
                      // style={[dynamicStyles.tableInput, { minWidth: 35, fontSize: 8 }]}
                      style={[dynamicStyles.tableInput, dynamicStyles.smallColumn]}
                    />
                    <TextInput
                      
                      value={String(entriesCol11[i] ?? "")}
                      maxLength={10}
                      onChangeText={(text) => handleChangeCol11(i, text)}
                      // style={[dynamicStyles.tableInput, { minWidth: 35, fontSize: 8 }]}
                      style={[dynamicStyles.tableInput, dynamicStyles.smallColumn]}
                    />
                    <TextInput
                      keyboardType="numeric"
                      value={String(entriesCol12[i] ?? "")}
                      maxLength={1}
                      onChangeText={(text) => handleChangeCol12(i, text)}
                      // style={[dynamicStyles.tableInput, { minWidth: 35, fontSize: 8 }]}
                      style={[dynamicStyles.tableInput, dynamicStyles.smallColumn]}
                    />


                  </View>
                ))}
              </View>
            </ScrollView>
          </View>

        </ScrollView>
      </View>
    );
    }
                      
  
