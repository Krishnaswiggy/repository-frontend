// import React, { useState } from 'react';
// import axios from 'axios';
// import './App.css';

// function App() {
//   const [data, setData] = useState([]);
//   const [loading, setLoading] = useState(false);

//   const handleSubmit = async () => {
//     try {
//       setLoading(true);

//       const res = await axios.get('http://localhost:5000/data');
//       // console.log(res)
//       console.log(res)
//       setData(res.data);
//     } catch (err) {
//       console.error(err);
//       alert('Failed to fetch data');
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <div className="container">
//       <h2>Snowflake Data Fetch</h2>

//       <button onClick={handleSubmit} disabled={loading}>
//         {loading ? 'Loading...' : 'Submit'}
//       </button>

//       {data.length > 0 && (
//         <table>
//           <thead>
//             <tr>
//               {Object.keys(data[0]).map((key) => (
//                 <th key={key}>{key}</th>
//               ))}
//             </tr>
//           </thead>

//           <tbody>
//             {data.map((row, i) => (
//               <tr key={i}>
//                 {Object.values(row).map((val, j) => (
//                   <td key={j}>{val}</td>
//                 ))}
//               </tr>
//             ))}
//           </tbody>
//         </table>
//       )}
//     </div>
//   );
// }

// export default App;

// import React, { useState } from 'react';
// import axios from 'axios';
// import * as XLSX from 'xlsx';
// import './App.css';

// function App() {
//   const [data, setData] = useState([]);
//   const [loading, setLoading] = useState(false);
//   const [currentPage, setCurrentPage] = useState(1);

//   const rowsPerPage = 20;

//   const handleSubmit = async () => {
//     try {
//       setLoading(true);

//       const res = await axios.get('http://localhost:5000/data');

//       console.log(res.data);

//       // ✅ FIXED
//       setData(res.data.data || []);

//       setCurrentPage(1);
//     } catch (err) {
//       console.error(err);
//       alert('Failed to fetch data');
//     } finally {
//       setLoading(false);
//     }
//   };

//   const indexOfLastRow = currentPage * rowsPerPage;
//   const indexOfFirstRow = indexOfLastRow - rowsPerPage;
//   const currentRows = data.slice(indexOfFirstRow, indexOfLastRow);
//   const totalPages = Math.ceil(data.length / rowsPerPage);

//   const handleDownload = () => {
//     const ws = XLSX.utils.json_to_sheet(data);
//     const wb = XLSX.utils.book_new();
//     XLSX.utils.book_append_sheet(wb, ws, "Data");
//     XLSX.writeFile(wb, "Snowflake_Data.xlsx");
//   };

//   return (
//     <div className="container">
//       <div className="header">
//         <h2>📊 Snowflake Data Viewer</h2>

//         <div>
//           <button onClick={handleSubmit} disabled={loading}>
//             {loading ? 'Loading...' : 'Fetch Data'}
//           </button>

//           {data.length > 0 && (
//             <button className="download-btn" onClick={handleDownload}>
//               ⬇ Download Excel
//             </button>
//           )}
//         </div>
//       </div>

//       {data.length > 0 && (
//         <>
//           <div className="table-wrapper">
//             <table>
//               <thead>
//                 <tr>
//                   {Object.keys(data[0]).map((key) => (
//                     <th key={key}>{key}</th>
//                   ))}
//                 </tr>
//               </thead>

//               <tbody>
//                 {currentRows.map((row, i) => (
//                   <tr key={i}>
//                     {Object.values(row).map((val, j) => (
//                       <td key={j}>{val}</td>
//                     ))}
//                   </tr>
//                 ))}
//               </tbody>
//             </table>
//           </div>

//           <div className="pagination">
//             <button 
//               onClick={() => setCurrentPage(p => p - 1)} 
//               disabled={currentPage === 1}
//             >
//               ⬅ Prev
//             </button>

//             <span>Page {currentPage} / {totalPages}</span>

//             <button 
//               onClick={() => setCurrentPage(p => p + 1)} 
//               disabled={currentPage === totalPages}
//             >
//               Next ➡
//             </button>
//           </div>
//         </>
//       )}
//     </div>
//   );
// }

// export default App;

import React, { useEffect, useState } from 'react';
import axios from 'axios';
import * as XLSX from 'xlsx';
import Papa from "papaparse";
import { useRef } from "react";

import './App.css';

function App() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [slot, setSlot] = useState('slot_1');
  const [whCode, setWhCode] = useState('cff');
  const [top80Data, settop80Data] = useState([]);
  const [UploadedData, setUploadedData] = useState([]);

  const rowsPerPage = 20;

  const handleSubmit = async () => {

    console.log("🧾 Selected Filters:");
    console.log("SLOT:", slot);
    console.log("WH_CODE:", whCode);


    try {
      setLoading(true);

      const res = await axios.get('http://localhost:5000/data',
        {
          params: {
            slot: slot,        // slot_1 / slot_2
            wh_code: whCode    // blr, chn, etc.
          }

        }

      );
      console.log(res);

      // 🔥 STEP 1: get both datasets
      // const mainData = res.data.data;
      // const top80 = res.data.top80data;


      if (slot === 'slot_1') {

        const mainData = res.data.data.map(row => ({
          ...row,
          ITEM_CODE: Number(row.ITEM_CODE)
        }));

        const top80 = res.data.top80data.map(row => ({
          ...row,
          ITEM_CODE: Number(row.ITEM_CODE)
        }));

        console.log('mainData---------', mainData);
        console.log('top80---------', top80);


        // 🔥 STEP 3: filter matching rows

        // 🔥 Create lookup set
        const top80Set = new Set(top80.map(item => item.ITEM_CODE));

        // ✅ matched rows
        const matchedData = mainData.filter(row =>
          top80Set.has(row.ITEM_CODE)
        );
        const movementPlanSum = mainData
          .filter(row => top80Set.has(row.ITEM_CODE))
          .reduce((sum, row) => {
            const value =
              row.movement_plan ??
              row.MOVEMENT_PLAN ??
              row["movement plan"] ??
              row["Movement Plan"] ??
              0;

            return sum + (Number(value) || 0);
          }, 0);
        settop80Data(movementPlanSum)
        // console.log("Movement Plan Sum:", movementPlanSum);
        console.log("Movement Plan Sum-top_80 total--------->:", movementPlanSum);
        console.log("✅ Matched rows:", matchedData);

        const rejectedData = mainData.filter(row =>
          !top80Set.has(row.ITEM_CODE)
        );

        console.log("❌ Rejected rows:", rejectedData);


        // 🔥 STEP 4: set to UI
        setData(matchedData);

        // setData(res.data.data || []);
        setCurrentPage(1);
        // Final Logics
        Finallogic(matchedData);

      } else {

        console.log(slot);

      }



    } catch (err) {
      console.error(err);
      alert('Failed to fetch data');
    } finally {
      setLoading(false);
    }


    // Final Logics
    // Finallogic();

  };

  // slot1 Final logic
  const Finallogic = (inputData) => {
    console.log("Logicenters----data-------------->", inputData);

    const storeMap = {};
    const itemMap = {};
    console.log('-------------------------------------->wdwddw', UploadedData);

    UploadedData.forEach(row => {
      // STORE mapping
      if (row.STORE_ID) {
        storeMap[row.STORE_ID] = {
          CITY: row.CITY,
          STORE_NAME: row.STORE_NAME
        };
      }

      // ITEM mapping
      if (row.ITEM_CODE) {
        itemMap[row.ITEM_CODE] = {
          PRODUCT_NAME: row.PRODUCT_NAME,
          PROCUREMENT_TYPE: row.PROCUREMENT_TYPE,
          WEIGHT: row.WEIGHT
        };
      }
    });
    const getNextDate = () => {
      const d = new Date();
      d.setDate(d.getDate() + 1);
      return d.toISOString().split("T")[0];
    };

    const whMap = {
      cvf: "VIJ_DD1",
      bgm: "BRL_DD1",
      tvm: "TVM_DD1",
      jpr: "JPR_DD1",
      bhu: "BHU_DD1",
      chd: "CHD_DD1",
      koh: "KOH_DD1",
      kol: "KOL_DD1",
      cpf: "PUN_DD1",
      cmp: "MUM_DD1",
      ncr: "NCR_DD1",
      blr: "BLR2_DD1",
      mbf: "BLR1_DD1",
      chn: "CHN_DD1",
      cff: "HYD_DD1",
    };

    const finalData = inputData.map(row => {
      const storeInfo = storeMap[row.STORE_ID] || {};
      const itemInfo = itemMap[row.ITEM_CODE] || {};

      // const cityName = (storeInfo.CITY || "").toLowerCase().trim();
      // const cityCode = cityToCode[cityName];
      const whSelected = whMap[whCode] || null;
      console.log("ROW---------------------", row);


      // const cityKey = cityKeyMap[cityName];
      return {
        CITY: storeInfo.CITY || null,
        STORE_ID: row.STORE_ID,
        STORE_NAME: storeInfo.STORE_NAME || null,

        SKU_ID: row.SKU_ID,
        ITEM_CODE: row.ITEM_CODE,

        PRODUCT_NAME: itemInfo.PRODUCT_NAME || null,
        PROCUREMENT_TYPE: itemInfo.PROCUREMENT_TYPE || null,
        WEIGHT: itemInfo.WEIGHT || null,

        INDENT: Number(row.MOVEMENT_PLAN) || 0,

        WH_SELECTED: whSelected,
        POD_DELIVERY_DATE: getNextDate(),
        Remarks: "DS_top80"
      };
    });

    console.log('top80separated------->', finalData);
    // AFTER you created finalData (DS_top80)

    const getKey = (storeId, itemCode) => `${storeId}_${itemCode}`;

    const existingSet = new Set(
      finalData.map(row => getKey(row.STORE_ID, row.ITEM_CODE))
    );

    const missingRows = UploadedData.filter(row => {
      const key = getKey(row.STORE_ID, row.ITEM_CODE);
      return !existingSet.has(key);
    });

    const additionalData = missingRows.map(row => {
      const storeInfo = storeMap[String(row.STORE_ID)] || {};
      const itemInfo = itemMap[String(row.ITEM_CODE)] || {};

      return {
        CITY: storeInfo.CITY || null,
        STORE_ID: row.STORE_ID,
        STORE_NAME: storeInfo.STORE_NAME || null,

        SKU_ID: row.SKU_ID || null,
        ITEM_CODE: row.ITEM_CODE,

        PRODUCT_NAME: itemInfo.PRODUCT_NAME || null,
        PROCUREMENT_TYPE: itemInfo.PROCUREMENT_TYPE || null,
        WEIGHT: itemInfo.WEIGHT || null,

        INDENT: Number(row.MOVEMENT_PLAN || row.INDENT) || 0,

        WH_SELECTED: whMap[whCode] || null,
        POD_DELIVERY_DATE: getNextDate(),

        Remarks: "DP_Allc"
      };
    });

    const mergedFinalData = [...finalData, ...additionalData];

    console.log("FINAL MERGED:", mergedFinalData);

    const totalIndent = mergedFinalData.reduce((sum, row) => {
      return sum + (Number(row.INDENT) || 0);
    }, 0);

    console.log(" Total INDENT--------------:", totalIndent);

    // DP_Allc value
    const dpAllcTotal = mergedFinalData
      .filter(row => row.Remarks === "DP_Allc")
      .reduce((sum, row) => sum + (Number(row.INDENT) || 0), 0);

    console.log("DP_Allc Total INDENT------------:", dpAllcTotal);
    setTotalIndentState(totalIndent);
    setDpAllcTotalState(dpAllcTotal);

    const uploadedIndentTotal = UploadedData.reduce((sum, row) => {
      const value =
        row.INDENT ??
        row.MOVEMENT_PLAN ??
        row["movement plan"] ??
        row["Movement Plan"] ??
        0;

      return sum + (Number(value) || 0);
    }, 0);

    console.log("UploadedData INDENT Total:", uploadedIndentTotal);
    setUploadedTotal(uploadedIndentTotal);
    setData(mergedFinalData);

    // setData(finalData)


  }

  const [totalIndentState, setTotalIndentState] = useState(0);
  const [dpAllcTotalState, setDpAllcTotalState] = useState(0);
  const [uploadedTotal, setUploadedTotal] = useState(0);

  // StoreAllc upload
  const cleanKey = (key) => {
    if (!key) return null;

    return String(key)
      .replace(/Sum of/gi, "")
      .replace(/\(Multiple Items\)/gi, "")
      .replace(/null/gi, "")
      .trim();
  };


  const handleFileUpload = (e) => {
    const file = e.target.files[0];

    if (!file) return;

    Papa.parse(file, {
      header: true,            // converts CSV → JSON using headers
      skipEmptyLines: true,
      dynamicTyping: true,     // auto converts numbers

      complete: (result) => {
        let data = result.data;

        // STEP 1: clean keys (fix __EMPTY, null, pivot headers)
        data = data.map((row) => {
          const cleaned = {};

          Object.keys(row).forEach((key, index) => {
            const newKey = cleanKey(key) || `COL_${index}`;
            cleaned[newKey] = row[key];
          });

          return cleaned;
        });

        // STEP 2: remove junk rows like Grand Total
        data = data.filter(
          (row) =>
            row.CITY !== "Grand Total" &&
            row.CITY !== null &&
            row.CITY !== ""
        );

        setUploadedData(data);

        console.log("Store allc---------->:", data);
      },
    });
  };

  const handleDownload = () => {
    if (!data.length) return;

    setDownloading(true);

    setTimeout(() => {
      const ws = XLSX.utils.json_to_sheet(data);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Data");
      XLSX.writeFile(wb, "Snowflake_Data.xlsx");

      setDownloading(false);
    }, 500); // slight delay for UX
  };

  const handleReset = () => {
    // clear all states
    setData([]);
    setUploadedData([]);
    // setFinalData([]);
    settop80Data(0);

    setTotalIndentState(0);
    setDpAllcTotalState(0);
    setUploadedTotal(0);

    setCurrentPage(1);
    setLoading(false);

    // clear filters
    // setSlot("");
    // setWhCode("");

    // clear file input (important)
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };



  const fileInputRef = useRef(null);

  const indexOfLastRow = currentPage * rowsPerPage;
  const currentRows = data.slice(indexOfLastRow - rowsPerPage, indexOfLastRow);
  const totalPages = Math.ceil(data.length / rowsPerPage);

  return (
    <div className="container">

      {/* 🔥 FULL SCREEN LOADER */}
      {loading && (
        <div className="overlay">
          <div className="loader"></div>
          <p>Fetching data from Snowflake...</p>
        </div>
      )}

      <div className="header">
        <h2>📊 Snowflake Data Viewer</h2>
        <div className="selected-info">
          <strong>Selected:</strong>
          Slot = {slot} | WH_CODE = {whCode}
        </div>


        <div className="filters">

          {/* SLOT DROPDOWN */}
          <div className="filter-group">
            <label>SLOT</label>
            <select value={slot} onChange={(e) => setSlot(e.target.value)}>
              <option value="slot_1">Slot 1</option>
              <option value="slot_2">Slot 2</option>
            </select>
          </div>

          {/* WH CODE DROPDOWN */}
          <div className="filter-group">
            <label>WH CODE</label>
            <select value={whCode} onChange={(e) => setWhCode(e.target.value)}>
              <option value="cff">cff</option>
              <option value="blr">blr</option>
              <option value="mbf">mbf</option>
              <option value="chn">chn</option>
              <option value="kol">kol</option>
              <option value="bhu">bhu</option>
              <option value="tvm">tvm</option>
              <option value="bgm">bgm</option>
              <option value="jpr">jpr</option>
              <option value="cvf">cvf</option>
              <option value="chd">chd</option>
              <option value="koh">koh</option>
              <option value="cpf">cpf</option>
              <option value="ncr">ncr</option>
              <option value="cmp">cmp</option>
            </select>
          </div>

          <div className="upload-section">
            <label>  {slot === "slot_1"
              ? "📂 Upload Store Allocation File"
              : "📂 Upload slot2 Item_codes"} </label>
            <input
              type="file"
              accept=".csv"
              ref={fileInputRef}
              onChange={handleFileUpload}
            />
          </div>
          Uploaded Data rows : {UploadedData.length}
        </div>
        <div>
          <button onClick={handleSubmit} disabled={loading}>
            Fetch Data
          </button>
          <button
            onClick={handleReset}
            style={{
              padding: "10px 20px",
              background: "#dc2626",
              color: "#fff",
              border: "none",
              borderRadius: "8px",
              cursor: "pointer",
              marginLeft: "10px"
            }}
          >
            Reset
          </button>

          {data.length > 0 && (
            <button
              className="download-btn"
              onClick={handleDownload}
              disabled={downloading}
            >
              {downloading ? "Preparing Excel..." : "⬇ Download Excel"}
            </button>
          )}
        </div>
      </div>

      {data.length > 0 && (
        <>
          <h4>
            Showing data for: {slot} | {whCode} |
            top80 : {top80Data} | Store_Allc_Value : {uploadedTotal} | Slot1_ value : {totalIndentState} |
            Percentage: {uploadedTotal
              ? ((totalIndentState / uploadedTotal) * 100).toFixed(2)
              : 0} %
          </h4>
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  {Object.keys(data[0]).map((key) => (
                    <th key={key}>{key}</th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {currentRows.map((row, i) => (
                  <tr key={i}>
                    {Object.values(row).map((val, j) => (
                      <td key={j}>{val}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="pagination">
            <button
              onClick={() => setCurrentPage(p => p - 1)}
              disabled={currentPage === 1}
            >
              ⬅ Prev
            </button>

            <span>Page {currentPage} / {totalPages}</span>

            <button
              onClick={() => setCurrentPage(p => p + 1)}
              disabled={currentPage === totalPages}
            >
              Next ➡
            </button>
          </div>
        </>
      )}
    </div>
  );
}

export default App;