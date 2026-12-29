import { publicApi, privateApi } from "@/lib/api/axios";
import { baseBowlsApi } from "@/lib/api/apiPaths";
import { testBaseBowlsApi } from "../../../../test/testApi";
import type { bowlType } from "@/lib/types/types";
import { isValidBtDbId } from "@/lib/validation/validation";
import { blankBowl } from "../initVals";
import axios from "axios";
import { toApiErrorMessage, toErrorMessage } from "../helpers";

// If running tests AND a test URL is defined, use it; otherwise use the app API path
const url = process.env.NODE_ENV === "test" && testBaseBowlsApi
  ? testBaseBowlsApi
  : baseBowlsApi;  

const oneBowlUrl = `${url}/bowl/`;

type ApiBowl = {
  id?: string;
  bowl_name?: string;
  city?: string;
  state?: string;
  url?: string;
};

type GetBowlsResponse = {
  bowls?: ApiBowl[];
};

type GetBowlResponse = {
  bowl?: ApiBowl;
};

type DeleteBowlResponse = {
  count?: number;
};

const mapApiBowlToBowl = (bowl: ApiBowl): bowlType => ({
  ...blankBowl,
  id: bowl.id ?? "",
  bowl_name: bowl.bowl_name ?? "",
  city: bowl.city ?? "",
  state: bowl.state ?? "",
  url: bowl.url ?? "",
});

/**
 * get array of bowls
 *
 * @returns {bowlType[]} - array of bowls
 * @throws {Error} - if API call fails
 */
export const getBowls = async (): Promise<bowlType[]> => {
  try {
    const response = await publicApi.get<GetBowlsResponse>(url);

    if (!Array.isArray(response.data?.bowls)) {
      throw new Error("Invalid bowls response");
    }

    return response.data.bowls.map(mapApiBowlToBowl);
  } catch (err) {
    throw new Error(`getBowls failed: ${toErrorMessage(err)}`);
  }
};

/**
 * upserts a bowl (updates or inserts)
 *
 * @param {bowlType} bowl - bowl to upsert
 * @returns {bowlType} - upserted bowl
 * @throws {Error} - if id is invalid, if the bowl is a duplicate, or if API call fails
 */
export const upsertBowl = async (bowl: bowlType): Promise<bowlType> => {
  if (!bowl || !isValidBtDbId(bowl.id, "bwl")) {
    throw new Error("Invalid bowl data");
  }

  try {
    const bowlJSON = JSON.stringify(bowl);
    const response = await privateApi.put<GetBowlResponse>(
      oneBowlUrl + bowl.id,
      bowlJSON
    );

    if (!response.data?.bowl) {
      throw new Error("Error upserting bowl");
    }

    return mapApiBowlToBowl(response.data.bowl);
  } catch (err) {
    // 409: another bowl has the same name, city and state. The message is
    // shown to the user, so don't add "upsertBowl failed" to it.
    if (axios.isAxiosError(err) && err.response?.status === 409) {
      throw new Error(toApiErrorMessage(err));
    }
    throw new Error(`upsertBowl failed: ${toErrorMessage(err)}`);
  }
};

/**
 * deletes a bowl
 *
 * @param {string} id - id of bowl to delete
 * @returns {number} - count of deleted bowls: 1, or 0 if already deleted
 * @throws {Error} - if id is invalid, if a tournament uses the bowl, or if API call fails
 */
export const deleteBowl = async (id: string): Promise<number> => {
  if (!isValidBtDbId(id, "bwl")) {
    throw new Error("Invalid bowl id");
  }

  try {
    const response = await privateApi.delete<DeleteBowlResponse>(
      oneBowlUrl + id
    );

    if (typeof response.data?.count !== "number") {
      throw new Error("Error deleting bowl");
    }

    return response.data.count;
  } catch (err) {
    // 409: a tournament uses this bowl. The message is shown to the user, so
    // don't add "deleteBowl failed" to it.
    if (axios.isAxiosError(err) && err.response?.status === 409) {
      throw new Error(toApiErrorMessage(err));
    }
    throw new Error(`deleteBowl failed: ${toErrorMessage(err)}`);
  }
};
