import { isTouchDevice } from "@/lib/mobileDevices/mobileDevices";
import type { bowlType, syncfusionColumnDef } from "@/lib/types/types";

export const bowlIdColName = "id";
export const bowlNameColName = "bowl_name";
export const cityColName = "city";
export const stateColName = "state";
export const urlColName = "url";

const isTouch = isTouchDevice();
const nameWidth = isTouch ? "150" : "180"; 
const cityWidth = isTouch ? "100" : "110";
const stateWidth = isTouch ? "50" : "100";
const urlWidth = isTouch ? "120" : "250";

/**
 * shows a bowl's url as a link that opens in a new tab
 *
 * Only http and https urls become links. Anything else, such as
 * "javascript:...", is shown as plain text so it can't run when clicked.
 */
const urlTemplate = (row: bowlType) => {
  const url = row.url ?? "";
  if (!/^https?:\/\//i.test(url)) return <span>{url}</span>;
  return (
    <a href={url} target="_blank" rel="noopener noreferrer" title={url}>
      {url}
    </a>
  );
};

/**
 * Creates the column definitions for the Syncfusion grid displaying bowls.
 *
 * @returns An array of column definitions for the Syncfusion grid displaying bowls.
 */
export const createBowlColumns = (): syncfusionColumnDef[] => {
  return [
    {
      field: bowlIdColName,
      headerText: "ID",
      isPrimaryKey: true,
      visible: false
    },
    {
      field: bowlNameColName,
      headerText: "Bowl Name",
      width: nameWidth
    },
    {
      field: cityColName,
      headerText: "City",
      width: cityWidth
    },
    {
      field: stateColName,
      headerText: "State",
      width: stateWidth
    },
    {
      field: urlColName,
      headerText: "Web Page",
      width: urlWidth,
      template: urlTemplate
    }
  ];  
};