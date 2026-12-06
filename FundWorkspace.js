import React, { useRef, useState } from "react";
import { Modal, Platform, Pressable, SafeAreaView, ScrollView, Text, TextInput, View, useWindowDimensions } from "react-native";
import { Picker } from "@react-native-picker/picker";
import { StatusBar } from "expo-status-bar";
import makeStyles from "./fundStyles";

const pages = [["statement", "Statement", "▤"], ["entries", "Fund entries", "⊞"], ["rates", "Rate schedule", "≡"]];
const views = [["Yearwise", "Yearwise"], ["Monthwise", "Monthwise"], ["SelectedYear", "Selected year"]];
const groups = ["Subscriptions", "Advances", "Adjustments", "Interest", "All fields"];
export const statementColumns = [
  ["mydate", "Start date", 116],
  ["endperiod", "End date", 82],
  ["manualAdjust", "Manual adjust", 98],
  ["openingbalance", "Opening balance", 108],
  ["Subscription", "Subscription", 96],
  ["Installments Credit", "Installment credit", 107],
  ["LS Credit", "Lump sum credit", 105],
  ["LS Debit", "Lump sum debit", 102],
  ["Interest", "Interest", 78],
  ["closingbalance", "Closing balance", 107],
  ["InterestRate%", "Interest %", 75],
];
const formatter = new Intl.NumberFormat("en-PK", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const amount = (value) => value != null && value !== "" && Number.isFinite(Number(value)) ? formatter.format(Number(value)) : "—";

function Button({ s, children, action, label, active, primary, disabled, compact }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label}
      accessibilityState={{ selected: active, disabled }} disabled={disabled} onPress={action}
      style={({ pressed }) => [s.button, compact && s.compactButton, active && s.active, primary && s.primary, (pressed || disabled) && s.dim]}>
      <Text style={[s.buttonText, compact && s.compactButtonText, primary && s.white]}>{children}</Text>
    </Pressable>
  );
}

function Field({ s, label, value, change, numeric, cell, dense, ...props }) {
  const [focused, setFocused] = useState(false);
  return (
    <TextInput accessibilityLabel={label} value={String(value ?? "")} onChangeText={change}
      placeholderTextColor={s.muted.color} autoComplete="off"
      keyboardType={numeric ? (Platform.OS === "ios" ? "numbers-and-punctuation" : "decimal-pad") : "default"}
      onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
      style={[s.field, cell && s.cellField, dense && s.statementField, focused && s.focused]} {...props} />
  );
}

function Select({ s, label, value, change, options, inHeader = false, enabled = true, compact = false }) {
  const [open, setOpen] = useState(false);
  const title = options.find(([key]) => key === value)?.[1] ?? "";
  const close = () => setOpen(false);

  return (
    <View style={inHeader ? s.headerSelect : [s.control, compact && s.compactControl]}>
      {!inHeader && <Text style={[s.label, compact && s.compactLabel]}>{label}</Text>}
      <View style={[s.select, compact && s.compactSelect]}>
        {Platform.OS === "web" ? (
          <Picker accessibilityLabel={label} selectedValue={value} onValueChange={change} enabled={enabled}
            style={[s.picker, inHeader && s.headerPicker, compact && s.compactPicker]}>
            {options.map(([key, option]) => <option key={key} value={key} style={s.pickerOption}>{option}</option>)}
          </Picker>
        ) : (
          <Pressable accessibilityRole="button" accessibilityLabel={label}
            accessibilityState={{ disabled: !enabled, expanded: open }} accessibilityValue={{ text: title }}
            disabled={!enabled} onPress={() => setOpen(true)}
            style={({ pressed }) => [s.nativePicker, compact && s.nativeCompactPicker, inHeader && s.nativeHeaderPicker, pressed && s.active]}>
            <Text style={[s.nativePickerText, inHeader && s.nativeHeaderText]}>{title}</Text>
            <View style={s.pickerChevron} accessibilityElementsHidden importantForAccessibility="no" />
          </Pressable>
        )}
      </View>
      {open && (
        <Modal visible transparent animationType="fade" onRequestClose={close}>
          <View style={s.pickerOverlay}>
            <Pressable style={s.pickerBackdrop} onPress={close} accessible={false} importantForAccessibility="no" />
            <View style={s.pickerMenu} accessibilityViewIsModal>
              <Text accessibilityRole="header" style={s.panelTitle}>{label}</Text>
              <ScrollView style={s.pickerOptions} keyboardShouldPersistTaps="handled">
                {options.map(([key, option]) => (
                  <Pressable key={key} accessibilityRole="button" accessibilityState={{ selected: key === value }}
                    onPress={() => { close(); change(key); }}
                    style={({ pressed }) => [s.pickerMenuRow, (key === value || pressed) && s.pickerSelectedRow]}>
                    <Text style={s.pickerMenuText}>{option || "Clear selection"}</Text>
                    {key === value && <Text accessibilityElementsHidden style={s.pickerMenuText}>{"\u2713"}</Text>}
                  </Pressable>
                ))}
              </ScrollView>
              <View style={s.pickerMenuFooter}><Button s={s} action={close}>Cancel</Button></View>
            </View>
          </View>
        </Modal>
      )}
    </View>
  );
}

function TableHeader({ s, items, dense }) {
  return (
    <View style={[s.tableHeader, dense && s.statementHeader]}>
      {items.map(([label, width, control]) => control ? (
        <View key={label} style={{ width }}>
          {control}
        </View>
      ) : (
        <Text key={label} style={[s.columnLabel, dense && s.statementHeading, { width }]}>{label}</Text>
      ))}
    </View>
  );
}

function PanelTitle({ s, children, detail }) {
  return (
    <View style={s.panelHeading}>
      <Text accessibilityRole="header" style={s.panelTitle}>{children}</Text>
      {detail && <Text style={s.muted}>{detail}</Text>}
    </View>
  );
}

export default function FundWorkspace({
  entryColumns, entryCount, fullDate, setFullDate, subscriptionMode, setSubscriptionMode,
  interestMode, setInterestMode, mode, setMode, fiscalOptions, fiscalYear, setFiscalYear,
  summaryValues, onSummaryChange, statement, adjustments, onAdjustmentChange,
  dates, onDateChange, gradeRows, usedGrades, onRateChange, onExport, exporting,
}) {
  const { width } = useWindowDimensions();
  const wide = width >= 980;
  const compact = width < 620;
  const [page, setPage] = useState("statement");
  const [dark, setDark] = useState(false);
  const [group, setGroup] = useState(groups[0]);
  const [shown, setShown] = useState(8);
  const [allGrades, setAllGrades] = useState(false);
  const [showGrades, setShowGrades] = useState(true);
  const [pinned, setPinned] = useState(true);
  const scroll = useRef(null);
  const s = React.useMemo(() => makeStyles(dark, wide, compact), [dark, wide, compact]);
  const periods = statement.filter((row) => row.mydate);
  const last = periods[periods.length - 1];
  const fiscalChoices = [
    ...(mode === "SelectedYear" && fiscalOptions.length ? [] : [["", ""]]),
    ...fiscalOptions.map((year) => [year, year]),
  ];
  const totals = last && statement.find((row) => row.myear === "TOTAL");
  const split = fullDate ? 2 : 3;
  const rowNumberWidth = compact ? 45 : 50;
  const entryWidth = (column) => {
    if (compact && column.label === "Month") return 62;
    if (compact && column.label === "Year") return 70;
    if (compact && column.label === "Effective date") return 117;
    if (compact && column.label === "Monthly subscription") return fullDate ? 147 : 100;
    if (compact && column.label === "Pay grade") return 88;
    return column.width ?? 155;
  };
  const other = entryColumns.slice(split);
  const visible = [entryColumns.slice(0, split), other.slice(0, 4), other.slice(4, 6), other.slice(6), entryColumns][groups.indexOf(group)];
  const grades = gradeRows.filter((row) => allGrades || usedGrades.has(row.id));
  const navigate = (id) => {
    setPage(id);
    scroll.current?.scrollTo({ y: 0, animated: false });
  };

  const brand = (
    <View style={s.brand}>
      <View style={s.mark} accessibilityElementsHidden importantForAccessibility="no">
        {[8, 14, 21].map((height, index) => <View key={height} style={[s.bar, { height, backgroundColor: index === 2 ? "#ead6a1" : "#c6e7ca" }]} />)}
      </View>
      <View>
        <Text style={s.brandTitle}>GP Fund</Text>
        <Text style={s.muted}>Provident fund calculator</Text>
      </View>
    </View>
  );
  const navigation = (
    <View style={s.navigation}>
      {pages.map(([id, title, icon]) => (
        <Pressable key={id} accessibilityRole="tab" accessibilityState={{ selected: page === id }}
          accessibilityLabel={title} onPress={() => navigate(id)} style={[s.navItem, page === id && s.active]}>
          <Text style={s.navIcon}>{icon}</Text>
          <Text style={s.navText}>{title}</Text>
        </Pressable>
      ))}
    </View>
  );

  return (
    <SafeAreaView style={s.safe}>
      <StatusBar style={dark ? "light" : "dark"} />
      <View style={s.shell}>
        {wide && (
          <View style={s.sidebar}>
            {brand}
            <Text style={s.navHeading}>WORKSPACE</Text>
            {navigation}
            <View style={s.sidebarFooter}>
              <Text style={s.label}>General Provident Fund</Text>
              <Text style={s.muted}>Amounts in Pakistani rupees</Text>
            </View>
          </View>
        )}
        <View style={s.main}>
          <View style={s.topbar}>
            {wide ? <Text style={s.muted}>Workspace  /  <Text style={s.label}>{pages.find(([id]) => id === page)[1]}</Text></Text> : brand}
            <Button s={s} action={() => setDark(!dark)}>{dark ? "Light mode" : "Dark mode"}</Button>
          </View>
          {!wide && navigation}
          <ScrollView ref={scroll} style={s.scroll} contentContainerStyle={s.content} keyboardShouldPersistTaps="handled">
            {page === "statement" && <>
              <View style={s.pageHeading}>
                <View style={s.headingCopy}>
                  <Text accessibilityRole="header" style={s.title}>Fund statement</Text>
                  <Text style={s.subtitle}>Review contributions, interest, and running balances.</Text>
                </View>
                <Button s={s} primary={Boolean(last)} disabled={!last || exporting} action={onExport}>{exporting ? "Exporting…" : "Export PDF"}</Button>
              </View>
              <View style={s.hero}>
                <View pointerEvents="none" style={s.heroArt}>
                  {[0, 27, 54].map((inset) => <View key={inset} style={[s.ring, { top: inset, right: inset, bottom: inset, left: inset }]} />)}
                </View>
                <View style={s.heroBalance}>
                  <Text style={s.heroLabel}>CLOSING BALANCE</Text>
                  <View style={s.balanceLine}>
                    <Text style={s.currency}>PKR</Text>
                    <Text selectable style={s.balance}>{amount(last?.closingbalance)}</Text>
                  </View>
                  <Text style={s.heroNote}>{last ? `Through ${last.endperiod || last.mydate}` : "Available after you enter fund dates"}</Text>
                </View>
                <View style={s.metrics}>
                  <View style={s.metric}><Text style={s.heroLabel}>SUBSCRIPTIONS</Text><Text style={s.metricValue}>{amount(totals?.Subscription)}</Text></View>
                  <View style={s.metric}><Text style={s.heroLabel}>INTEREST</Text><Text style={s.metricValue}>{amount(totals?.Interest)}</Text></View>
                </View>
              </View>
              <View style={s.panel}>
                <PanelTitle s={s}>Opening balance</PanelTitle>
                <View style={s.controls}>
                  <View style={s.control}>
                    <Text style={s.label}>Opening balance (PKR)</Text>
                    <Field s={s} label="Opening balance" value={summaryValues[4]} change={(value) => onSummaryChange(4, value)} placeholder="0.00" numeric />
                  </View>
                  {mode === "SelectedYear" && [["Previous balance", 5], ["Previous interest", 6], ["Balance with interest", 7]].map(([label, index]) => (
                    <View style={s.control} key={index}>
                      <Text style={s.label}>{label}</Text>
                      <Text style={s.readValue}>{amount(last && summaryValues[index])}</Text>
                    </View>
                  ))}
                </View>
              </View>
              <View style={s.panel}>
                <PanelTitle s={s} detail={`${periods.length} ${periods.length === 1 ? "period" : "periods"}`}>Transaction history</PanelTitle>
                <View style={s.toolbar}>
                  <Select s={s} label="Statement view" value={mode} change={setMode} options={views} />
                  {last && <Button s={s} compact active={pinned} action={() => setPinned(!pinned)}>{pinned ? "Unpin header" : "Pin header"}</Button>}
                </View>
                <>
                  {last && <Text style={s.hint}>Scroll sideways for all columns. Edit manual adjustments directly in the table.</Text>}
                  <ScrollView horizontal keyboardShouldPersistTaps="handled">
                    <View style={s.table}>
                      <TableHeader s={s} dense items={statementColumns.map(([id, label, size]) => [
                        label, size, id === "mydate" && (
                          <Select s={s} label="Fiscal year" value={fiscalYear} change={setFiscalYear}
                            options={fiscalChoices} enabled={fiscalOptions.length > 0} inHeader />
                        ),
                      ])} />
                      <ScrollView nestedScrollEnabled scrollEnabled={pinned} keyboardShouldPersistTaps="handled"
                        style={pinned ? s.pinned : undefined}>
                        {periods.map((row, index) => (
                          <View key={row.mydate + index} style={[s.row, s.statementRow, index % 2 === 1 && s.stripe]}>
                            {statementColumns.map(([id, , size]) => id === "manualAdjust" ? (
                              <View key={id} style={[s.cellBox, s.statementCellBox, { width: size }]}>
                                <Field s={s} label={`Adjustment for ${row.mydate}`} value={adjustments[row.mydate] ?? row[id]}
                                  change={(value) => onAdjustmentChange(row.mydate, value)} numeric cell dense />
                              </View>
                            ) : (
                              <Text key={id} style={[s.cell, s.statementCell, { width: size }, id === "closingbalance" && s.emphasis]}>
                                {id === "mydate" || id === "endperiod" ? row[id] : id === "InterestRate%" ? `${row[id] ?? 0}%` : amount(row[id])}
                              </Text>
                            ))}
                          </View>
                        ))}
                      </ScrollView>
                    </View>
                  </ScrollView>
                </>
                {!last && (
                  <View style={s.empty}>
                    <View style={s.emptyIcon}><Text style={s.navIcon}>▤</Text></View>
                    <Text style={s.emptyTitle}>Your statement starts here</Text>
                    <Text style={s.emptyCopy}>Add effective dates and subscription details to see your fund calculations.</Text>
                    <Button s={s} primary action={() => navigate("entries")}>Enter fund details  →</Button>
                  </View>
                )}
              </View>
            </>}

            {page === "entries" && <>
              <View style={s.pageHeading}>
                <View style={s.headingCopy}>
                  <Text accessibilityRole="header" style={s.title}>Fund entries</Text>
                  <Text style={s.subtitle}>Record subscriptions, advances, recoveries, and adjustments.</Text>
                </View>
              </View>
              <View style={s.panel}>
                <PanelTitle s={s}>Calculation settings</PanelTitle>
                <View style={[s.controls, s.settingsControls]}>
                  <Select s={s} compact label="Subscription method" value={subscriptionMode} change={setSubscriptionMode}
                    options={[["Mannualsubscription", "Manual amount"], ["Autosubscription", "By pay grade"]]} />
                  <Select s={s} compact label="Apply interest" value={interestMode} change={setInterestMode}
                    options={[["Interestyes", "Yes"], ["Interestno", "No"]]} />
                  <Select s={s} compact label="Effective date entry" value={String(fullDate)} change={(value) => setFullDate(value === "true")}
                    options={[["false", "Separate month and year"], ["true", "Full date or paste"]]} />
                </View>
              </View>
              <View style={s.panel}>
                <PanelTitle s={s} detail={`Rows 1–${shown} of ${entryCount}`}>Entry register</PanelTitle>
                <View style={s.actions}>
                  {groups.map((item) => <Button key={item} s={s} active={group === item} action={() => setGroup(item)}>{item}</Button>)}
                </View>
                <Text style={s.hint}>
                  {fullDate && (group === groups[0] || group === "All fields")}
                </Text>
                <ScrollView key={group} horizontal keyboardShouldPersistTaps="handled">
                  <View style={s.table}>
                    <TableHeader s={s} items={[["Row", rowNumberWidth], ...visible.map((column) => [column.label, entryWidth(column)])]} />
                    {Array.from({ length: shown }, (_, index) => (
                      <View key={index} style={[s.row, index % 2 === 1 && s.stripe]}>
                        <Text style={[s.cell, s.rowNumber, { width: rowNumberWidth }]}>{String(index + 1).padStart(2, "0")}</Text>
                        {visible.map((column) => (
                          <View key={column.label} style={[s.cellBox, { width: entryWidth(column) }]}>
                            <Field s={s} cell label={`Row ${index + 1}, ${column.label}`} value={column.values[index]}
                              change={(value) => column.change(index, value)} numeric={column.numeric}
                              placeholder={column.placeholder ?? (column.date ? "DD.MM.YYYY" : "—")}
                              multiline={column.paste} numberOfLines={column.paste ? 1 : undefined} maxLength={column.maxLength ?? (column.date && !column.paste ? 10 : undefined)} />
                          </View>
                        ))}
                      </View>
                    ))}
                  </View>
                </ScrollView>
                {shown < entryCount && <View style={s.actions}><Button s={s} action={() => setShown(Math.min(shown + 8, entryCount))}>Show more rows</Button></View>}
              </View>
            </>}

            {page === "rates" && <>
              <View style={s.pageHeading}>
                <View style={s.headingCopy}>
                  <Text accessibilityRole="header" style={s.title}>Rate schedule</Text>
                  <Text style={s.subtitle}>Edit the prescribed dates and subscription amounts used for pay grades.</Text>
                </View>
              </View>
              <View style={s.panel}>
                <PanelTitle s={s}>Prescribed dates and grades</PanelTitle>
                <View style={s.actions}>
                  <Button s={s} active={!showGrades} action={() => setShowGrades(!showGrades)}>{showGrades ? "Dates only" : "Show grades"}</Button>
                  {showGrades && <Button s={s} active={allGrades} action={() => setAllGrades(!allGrades)}>{allGrades ? "Show grades in use" : "Show all 22 grades"}</Button>}
                </View>
                <Text style={s.hint}>Keep dates in chronological order. Scroll sideways to see later effective dates.</Text>
                <ScrollView horizontal keyboardShouldPersistTaps="handled">
                  <View style={s.table}>
                    <View style={[s.row, s.tableHeader]}>
                      <Text style={[s.columnLabel, s.gradeLabel]}>Effective date</Text>
                      {dates.map((date, index) => (
                        <View style={s.dateBox} key={index}>
                          <Field s={s} cell label={`Effective date ${index + 1}`} value={date} maxLength={10} change={(value) => onDateChange(index, value)} />
                        </View>
                      ))}
                    </View>
                    {showGrades && grades.map((row, index) => (
                      <View style={[s.row, index % 2 === 1 && s.stripe]} key={row.id}>
                        <Text style={[s.cell, s.gradeLabel]}>Grade {row.id}</Text>
                        {row.values.map((value, column) => (
                          <View style={s.dateBox} key={column}>
                            <Field s={s} cell label={`Grade ${row.id} rate for ${dates[column]}`} value={value} numeric
                              change={(text) => onRateChange(column, text, row.setGrade, row.setSubGrade)} />
                          </View>
                        ))}
                      </View>
                    ))}
                  </View>
                </ScrollView>
                {showGrades && !grades.length && <Text style={s.hint}>Grades entered in the register appear here. Show all grades to browse the full schedule.</Text>}
              </View>
            </>}
          </ScrollView>
        </View>
      </View>
    </SafeAreaView>
  );
}
