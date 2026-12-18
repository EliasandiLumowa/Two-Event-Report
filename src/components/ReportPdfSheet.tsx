"use client";

import React from "react";
import { EventReport, ReportItemRow } from "@/types/report";
import { distributeSlotsLikePdf, formatPdfDate } from "@/lib/template";

interface ReportPdfSheetProps {
  report: EventReport;
  innerRef?: React.Ref<HTMLDivElement>;
}

function renderSlotGrid(row: ReportItemRow, minHeightPx: number) {
  const cols = row.columns || 4;
  const distributed = distributeSlotsLikePdf(row.key, row.crewSlots, cols);

  return (
    <div
      style={{
        display: "flex",
        alignItems: "stretch",
        width: "100%",
        minHeight: `${minHeightPx}px`,
      }}
    >
      {distributed.map((colItems, colIdx) => (
        <div
          key={colIdx}
          style={{
            flex: 1,
            minWidth: 0,
            borderLeft: colIdx === 0 ? "none" : "1px solid #1a1a1a",
            padding: "3px 6px 7px 6px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-around",
            gap: "2px",
            boxSizing: "border-box",
          }}
        >
          {colItems.map((slot) => (
            <div
              key={slot.index}
              style={{
                fontSize: "10.5px",
                lineHeight: "1.45",
                paddingBottom: "2px",
                color: "#111111",
                whiteSpace: "normal",
                wordBreak: "break-word",
              }}
            >
              <span>{slot.index}.</span>
              {slot.value.trim() ? (
                <span style={{ marginLeft: "3px", fontWeight: 500 }}>
                  {slot.value.trim()}
                </span>
              ) : null}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

function getMalamHeight(key: string, slotCount: number): number {
  if (key === "papan_panjang") return slotCount > 8 ? 60 : 42;
  if (key === "ht" || key === "outfit_malam") return slotCount > 20 ? 130 : 105;
  if (key === "saramonic" || key === "megaphone") return 30;
  return 28;
}

function getPagiHeight(key: string, slotCount: number): number {
  if (key === "totebag") return slotCount > 6 ? 64 : 62;
  if (key === "kipas") return 36;
  if (key === "payung" || key === "dll") return 28;
  return 36;
}

export default function ReportPdfSheet({ report, innerRef }: ReportPdfSheetProps) {
  const cellBorder = "1px solid #1a1a1a";
  const outfitCewek = report.pagiItems.find((i) => i.key === "outfit_pagi_cewek");
  const outfitCowok = report.pagiItems.find((i) => i.key === "outfit_pagi_cowok");
  const outfitPagiTotalSlots = outfitCewek?.crewSlots.length || 8;
  const outfitPagiRowHeight = outfitPagiTotalSlots > 8 ? 44 : 38;

  return (
    <div
      ref={innerRef}
      className="pdf-print-sheet"
      style={{
        position: "relative",
        width: "816px",
        minHeight: "1056px",
        backgroundColor: "#ffffff",
        color: "#111111",
        fontFamily: "'Times New Roman', Times, Georgia, serif",
        padding: "20px 28px 18px 28px",
        boxSizing: "border-box",

      }}
    >
      {/* Watermark Logo TWO Emas di Belakang Tabel */}
      <img
        src="/images/two-logo-gold.png"
        alt=""
        aria-hidden="true"
        style={{
          position: "absolute",
          top: "178px",
          left: "50%",
          transform: "translateX(-50%)",
          width: "730px",
          height: "auto",
          opacity: 0.18,
          pointerEvents: "none",
          userSelect: "none",
          zIndex: 0,
        }}
      />

      {/* Konten Utama */}
      <div style={{ position: "relative", zIndex: 1 }}>
        {/* Header Logo Kiri Atas */}
        <img
          src="/images/two-logo-header.png"
          alt="TWO The Wedding Organizer"
          style={{
            position: "absolute",
            top: "-2px",
            left: "40px",
            width: "102px",
            height: "auto",
            pointerEvents: "none",
          }}
        />

        {/* Judul Tengah */}
        <div style={{ textAlign: "center", paddingTop: "6px" }}>
          <div
            style={{
              fontSize: "19px",
              letterSpacing: "0.5px",
              textDecoration: "underline",
              textUnderlineOffset: "3px",
              lineHeight: 1.15,
            }}
          >
            EVENT REPORT
          </div>
          <div style={{ fontSize: "13.5px", fontStyle: "italic", marginTop: "2px" }}>
            TWO The Wedding Organizer
          </div>
          <div
            style={{
              fontSize: "15px",
              marginTop: "14px",
              letterSpacing: "0.4px",
              textTransform: "uppercase",
              minHeight: "18px",
            }}
          >
            {report.eventName || "NAMA EVENT"}
          </div>
          <div
            style={{
              fontSize: "14px",
              marginTop: "10px",
              letterSpacing: "0.3px",
              textTransform: "uppercase",
            }}
          >
            {formatPdfDate(report.eventDate)}
          </div>
          <div
            style={{
              fontSize: "13.5px",
              marginTop: "12px",
              marginBottom: "8px",
              letterSpacing: "0.3px",
              textTransform: "uppercase",
            }}
          >
            LIST PROPERTY MALAM TWO
          </div>
        </div>

        {/* TABLE 1: LIST PROPERTY MALAM TWO */}
        <table
          style={{
            width: "100%",
            borderCollapse: "collapse",
            tableLayout: "fixed",
            backgroundColor: "transparent",
          }}
        >
          <colgroup>
            <col style={{ width: "24%" }} />
            <col style={{ width: "11%" }} />
            <col style={{ width: "65%" }} />
          </colgroup>
          <thead>
            <tr>
              <th
                style={{
                  border: cellBorder,
                  fontSize: "12.5px",
                  fontStyle: "italic",
                  fontWeight: 400,
                  padding: "4px 6px",
                  textAlign: "center",
                }}
              >
                Deskripsi
              </th>
              <th
                style={{
                  border: cellBorder,
                  fontSize: "12.5px",
                  fontStyle: "italic",
                  fontWeight: 400,
                  padding: "2px 4px 8px 4px",
                  textAlign: "center",
                  lineHeight: 1.3,
                }}
              >
                Total
                <br />
                Keseluruhan
              </th>
              <th
                style={{
                  border: cellBorder,
                  fontSize: "12.5px",
                  fontStyle: "italic",
                  fontWeight: 400,
                  padding: "4px 6px",
                  textAlign: "center",
                }}
              >
                Crew
              </th>
            </tr>
          </thead>
          <tbody>
            {report.malamItems.map((row) => (
              <tr key={row.key}>
                <td
                  style={{
                    border: cellBorder,
                    fontSize: "12px",
                    padding: "3px 7px",
                    verticalAlign: row.key === "outfit_malam" ? "top" : "middle",
                    whiteSpace: row.subLabel?.trim() ? "normal" : "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  <div>{row.label}</div>
                  {row.subLabel?.trim() ? (
                    <div style={{ fontSize: "10.5px", marginTop: "2px", fontStyle: "italic" }}>
                      {row.subLabel.trim()}
                    </div>
                  ) : null}
                </td>
                <td
                  style={{
                    border: cellBorder,
                    fontSize: "12.5px",
                    padding: "3px 4px",
                    textAlign: "center",
                    verticalAlign: "middle",
                  }}
                >
                  {row.total}
                </td>
                <td style={{ border: cellBorder, padding: 0, verticalAlign: "middle" }}>
                  {row.mode === "slots" ? (
                    renderSlotGrid(row, getMalamHeight(row.key, row.crewSlots.length))
                  ) : (
                    <div
                      style={{
                        height: `${getMalamHeight(row.key, row.crewSlots.length)}px`,
                        padding: "0 8px",
                        fontSize: "11px",
                        display: "flex",
                        alignItems: "center",
                        whiteSpace: "nowrap",
                        textOverflow: "ellipsis",
                      }}
                    >
                      {row.noteText?.trim() || ""}
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* TABLE 2 TITLE */}
        <div
          style={{
            textAlign: "center",
            fontSize: "13.5px",
            marginTop: "10px",
            marginBottom: "6px",
            letterSpacing: "0.3px",
            textTransform: "uppercase",
          }}
        >
          LIST PROPERTI PAGI TWO
        </div>

        {/* TABLE 2: LIST PROPERTI PAGI TWO */}
        <table
          style={{
            width: "100%",
            borderCollapse: "collapse",
            tableLayout: "fixed",
            backgroundColor: "transparent",
          }}
        >
          <colgroup>
            <col style={{ width: "24%" }} />
            <col style={{ width: "11%" }} />
            <col style={{ width: "65%" }} />
          </colgroup>
          <thead>
            <tr>
              <th
                style={{
                  border: cellBorder,
                  fontSize: "12.5px",
                  fontStyle: "italic",
                  fontWeight: 400,
                  padding: "2px 7px 7px 7px",
                  textAlign: "center",
                }}
              >
                Deskripsi
              </th>
              <th
                style={{
                  border: cellBorder,
                  fontSize: "12.5px",
                  fontStyle: "italic",
                  fontWeight: 400,
                  padding: "3px 4px",
                  textAlign: "center",
                }}
              >
                Total
              </th>
              <th
                style={{
                  border: cellBorder,
                  fontSize: "12.5px",
                  fontStyle: "italic",
                  fontWeight: 400,
                  padding: "3px 6px",
                  textAlign: "center",
                }}
              >
                Crew
              </th>
            </tr>
          </thead>
          <tbody>
            {report.pagiItems.map((row) => {
              if (row.mode === "shared_child") return null;

              if (row.mode === "shared_parent" && outfitCewek && outfitCowok) {
                return (
                  <React.Fragment key={row.key}>
                    <tr>
                      <td
                        style={{
                          border: cellBorder,
                          fontSize: "12px",
                          padding: "3px 7px",
                          verticalAlign: "top",
                          height: `${outfitPagiRowHeight}px`,
                          boxSizing: "border-box",
                        }}
                      >
                        <div>{outfitCewek.label}</div>
                        {outfitCewek.subLabel?.trim() ? (
                          <div style={{ fontSize: "10.5px", fontStyle: "italic", marginTop: "2px" }}>
                            {outfitCewek.subLabel.trim()}
                          </div>
                        ) : null}
                      </td>
                      <td
                        style={{
                          border: cellBorder,
                          fontSize: "12.5px",
                          textAlign: "center",
                          verticalAlign: "middle",
                        }}
                      >
                        {outfitCewek.total}
                      </td>
                      <td rowSpan={2} style={{ border: cellBorder, padding: 0, verticalAlign: "middle" }}>
                        {renderSlotGrid(outfitCewek, outfitPagiRowHeight * 2)}
                      </td>
                    </tr>
                    <tr>
                      <td
                        style={{
                          border: cellBorder,
                          fontSize: "12px",
                          padding: "3px 7px",
                          verticalAlign: "top",
                          height: `${outfitPagiRowHeight}px`,
                          boxSizing: "border-box",
                        }}
                      >
                        <div>{outfitCowok.label}</div>
                        {outfitCowok.subLabel?.trim() ? (
                          <div style={{ fontSize: "10.5px", fontStyle: "italic", marginTop: "2px" }}>
                            {outfitCowok.subLabel.trim()}
                          </div>
                        ) : null}
                      </td>
                      <td
                        style={{
                          border: cellBorder,
                          fontSize: "12.5px",
                          textAlign: "center",
                          verticalAlign: "middle",
                        }}
                      >
                        {outfitCowok.total}
                      </td>
                    </tr>
                  </React.Fragment>
                );
              }

              return (
                <tr key={row.key}>
                  <td
                    style={{
                      border: cellBorder,
                      fontSize: "12px",
                      padding: "3px 7px",
                      verticalAlign: row.key === "totebag" || row.key === "kipas" ? "top" : "middle",
                    }}
                  >
                    <div>{row.label}</div>
                    {row.subLabel?.trim() ? (
                      <div style={{ fontSize: "10.5px", fontStyle: "italic", marginTop: "2px" }}>
                        {row.subLabel.trim()}
                      </div>
                    ) : null}
                  </td>
                  <td
                    style={{
                      border: cellBorder,
                      fontSize: "12.5px",
                      textAlign: "center",
                      verticalAlign: "middle",
                      padding: "3px 4px",
                    }}
                  >
                    {row.total}
                  </td>
                  <td style={{ border: cellBorder, padding: 0, verticalAlign: "middle" }}>
                    {row.mode === "slots" ? (
                      renderSlotGrid(row, getPagiHeight(row.key, row.crewSlots.length))
                    ) : (
                      <div
                        style={{
                          height: `${getPagiHeight(row.key, row.crewSlots.length)}px`,
                          padding: "0 8px",
                          fontSize: "11px",
                          display: "flex",
                          alignItems: "center",
                          whiteSpace: "nowrap",
                          textOverflow: "ellipsis",
                        }}
                      >
                        {row.noteText?.trim() || ""}
                      </div>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {/* Tanda Tangan / Area Kanan Bawah */}
        <div
          style={{
            marginTop: "22px",
            display: "flex",
            justifyContent: "flex-end",
            paddingRight: "112px",
          }}
        >
          <div style={{ textAlign: "center", minWidth: "150px" }}>
            <div style={{ fontSize: "13.5px", fontFamily: "system-ui, Arial, sans-serif" }}>
              {report.areaPic || "Area 1"}
            </div>
            <div
              style={{
                marginTop: report.picName?.trim() ? "14px" : "24px",
                borderBottom: "1.2px solid #1a1a1a",
                width: "120px",
                marginLeft: "auto",
                marginRight: "auto",
              }}
            />
            {report.picName?.trim() ? (
              <div style={{ fontSize: "11px", marginTop: "3px" }}>{report.picName.trim()}</div>
            ) : null}
          </div>
        </div>

        {/* Footer Tagline */}
        <div style={{ textAlign: "center", marginTop: "18px" }}>
          <div
            style={{
              fontSize: "16px",
              fontWeight: 700,
              fontStyle: "italic",
              letterSpacing: "0.3px",
            }}
          >
            THANK YOU FOR TRUSTING US !
          </div>
          <div
            style={{
              fontSize: "16px",
              fontWeight: 700,
              letterSpacing: "0.3px",
              marginTop: "2px",
            }}
          >
            MAKE YOUR DREAMS COME TRUE
          </div>
        </div>
      </div>
    </div>
  );
}
