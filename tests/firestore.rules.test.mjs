import { after, before, beforeEach, describe, test } from "node:test";
import { readFile } from "node:fs/promises";
import assert from "node:assert/strict";
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
} from "@firebase/rules-unit-testing";
import { doc, getDoc, setDoc, updateDoc, deleteDoc } from "firebase/firestore";

const projectId = "demo-habit-hero";
let testEnv;

before(async () => {
  testEnv = await initializeTestEnvironment({
    projectId,
    firestore: {
      rules: await readFile("firestore.rules", "utf8"),
    },
  });
});

beforeEach(async () => {
  await testEnv.clearFirestore();
});

after(async () => {
  await testEnv.cleanup();
});

async function seed(path, data) {
  await testEnv.withSecurityRulesDisabled(async (context) => {
    await setDoc(doc(context.firestore(), path), data);
  });
}

describe("profiles", () => {
  test("an owner can create and read a matching profile", async () => {
    const owner = testEnv.authenticatedContext("owner").firestore();
    const profile = doc(owner, "profiles/owner");

    await assertSucceeds(setDoc(profile, { id: "owner", username: "Owner" }));
    const snapshot = await assertSucceeds(getDoc(profile));
    assert.equal(snapshot.data().username, "Owner");
  });

  test("users cannot read or create another user's profile", async () => {
    await seed("profiles/victim", { id: "victim", username: "Victim" });
    const attacker = testEnv.authenticatedContext("attacker").firestore();

    await assertFails(getDoc(doc(attacker, "profiles/victim")));
    await assertFails(
      setDoc(doc(attacker, "profiles/victim"), {
        id: "victim",
        username: "Attacker",
      }),
    );
  });
});

for (const collectionName of ["habits", "tasks"]) {
  describe(collectionName, () => {
    test("an owner can create, read, update, and delete their document", async () => {
      const owner = testEnv.authenticatedContext("owner").firestore();
      const ownedDocument = doc(owner, `${collectionName}/owned`);

      await assertSucceeds(
        setDoc(ownedDocument, { user_id: "owner", title: "Original" }),
      );
      await assertSucceeds(getDoc(ownedDocument));
      await assertSucceeds(updateDoc(ownedDocument, { title: "Updated" }));
      await assertSucceeds(deleteDoc(ownedDocument));
    });

    test("an attacker cannot create a document assigned to a victim", async () => {
      const attacker = testEnv.authenticatedContext("attacker").firestore();

      await assertFails(
        setDoc(doc(attacker, `${collectionName}/forged`), {
          user_id: "victim",
          title: "Forged",
        }),
      );
    });

    test("an attacker cannot read, update, or delete a victim's document", async () => {
      await seed(`${collectionName}/victim-document`, {
        user_id: "victim",
        title: "Private",
      });
      const attacker = testEnv.authenticatedContext("attacker").firestore();
      const victimDocument = doc(
        attacker,
        `${collectionName}/victim-document`,
      );

      await assertFails(getDoc(victimDocument));
      await assertFails(updateDoc(victimDocument, { title: "Changed" }));
      await assertFails(deleteDoc(victimDocument));
    });

    test("an owner cannot transfer a document to another user", async () => {
      await seed(`${collectionName}/owned`, {
        user_id: "owner",
        title: "Owned",
      });
      const owner = testEnv.authenticatedContext("owner").firestore();

      await assertFails(
        updateDoc(doc(owner, `${collectionName}/owned`), {
          user_id: "victim",
        }),
      );
    });
  });
}

describe("public and anonymous access", () => {
  test("quotes are publicly readable but not writable", async () => {
    await seed("quotes/daily", { content: "Keep going" });
    const anonymous = testEnv.unauthenticatedContext().firestore();

    await assertSucceeds(getDoc(doc(anonymous, "quotes/daily")));
    await assertFails(
      setDoc(doc(anonymous, "quotes/injected"), { content: "Injected" }),
    );
  });

  test("anonymous users cannot read private data", async () => {
    await seed("habits/private", { user_id: "owner", title: "Private" });
    const anonymous = testEnv.unauthenticatedContext().firestore();

    await assertFails(getDoc(doc(anonymous, "habits/private")));
  });
});
