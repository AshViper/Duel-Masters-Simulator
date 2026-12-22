---
tags: [codemap, generated]
generated: 2026-12-22
---
# src/core/engine/queries.ts（1661行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

ゲーム状態を読むだけの関数群（状態を変更しない）。UI・AI・エンジンで共用する。

## トップレベル

- L34 **export** fn `sealForQueries`
- L38 fn `cached`
- L48 **export** fn `def`
- L70 fn `creatureIfMet`
- L82 fn `asTamaseed`
- L90 fn `withGodLinks`
- L111 **export** fn `godLinkKinds`
- L118 **export** fn `psychicBackDef`
- L130 fn `withSouls`
- L150 fn `withSurvivors`
- L164 **export** fn `forbiddenDef`
- L188 **export** fn `isIgnored`
- L197 **export** fn `battleCards`
- L203 **export** fn `battleAndFields`
- L208 **export** fn `castleShields`
- L212 **export** fn `isCastleDef`
- L217 **export** fn `canSummonFromZone`
- L227 **export** fn `canChargeCard`
- L235 **export** fn `graveManaLocked`
- L241 **export** fn `zoneSummonSource`
- L258 fn `shieldCopyDef`
- L266 fn `hyperDef`
- L283 **export** fn `hyperizeCandidates`
- L301 **export** fn `manaHasAllCivs`
- L314 fn `payCivs`
- L321 fn `hasRace`
- L325 **export** fn `matchFilter`
- L335 **export** fn `matchTwinSpellSide`
- L344 fn `matchFilterImpl`
- L456 **export** fn `canTapAbility`
- L463 **export** fn `gearsOn`
- L468 **export** fn `matchFace`
- L490 **export** interface `ActiveStatic`
- L497 **export** fn `activeStatics`
- L501 fn `activeStaticsImpl`
- L522 **export** fn `abilitiesIgnored`
- L530 fn `turnIgnored`
- L544 fn `permanentIgnores`
- L555 **export** fn `spellEffectsIgnored`
- L562 fn `namedIgnored`
- L571 **export** fn `cardLabel`
- L588 **export** fn `shieldTriggerIgnored`
- L605 **export** fn `shieldTriggerLocked`
- L613 fn `ownerMatches`
- L617 fn `appliesToCreature`
- L627 fn `mergeKeywords`
- L642 **export** fn `keywords`
- L646 fn `keywordsImpl`
- L663 **export** fn `withoutAttackLocks`
- L669 **export** fn `ignoresAttackLocks`
- L673 **export** fn `power`
- L677 fn `powerImpl`
- L697 **export** fn `breakerCount`
- L717 fn `justDiving`
- L724 **export** fn `isUntargetable`
- L734 **export** fn `cannotBeAttacked`
- L740 **export** fn `oncePerTurnCostMods`
- L761 **export** fn `effectiveCost`
- L765 fn `effectiveCostImpl`
- L830 fn `civFloor`
- L835 **export** fn `evolveCount`
- L840 fn `bestEvolveTotal`
- L847 **export** fn `usesHyperEnergy`
- L855 **export** fn `sasageruCandidates`
- L867 **export** fn `minimalSacrifice`
- L882 **export** fn `playLimitReached`
- L897 **export** fn `isAura`
- L901 **export** fn `isCrossGear`
- L906 **export** fn `isGrCard`
- L911 **export** fn `canCross`
- L921 **export** fn `cannotLeaveNow`
- L931 **export** fn `cannotLose`
- L941 **export** fn `handProtected`
- L946 **export** fn `forcedAttackers`
- L951 **export** fn `entryBlocked`
- L962 **export** fn `useBlocked`
- L978 **export** fn `freeCross`
- L983 **export** fn `crossCost`
- L987 **export** fn `playRestriction`
- L1020 **export** fn `isSummoningSick`
- L1029 **export** fn `canAttackWith`
- L1033 fn `canAttackWithImpl`
- L1052 **export** fn `attackTargets`
- L1056 fn `attackTargetsImpl`
- L1093 **export** fn `blockersFor`
- L1118 **export** fn `targetCandidates`
- L1147 **export** fn `countQuantity`
- L1169 **export** fn `evalCondition`
- L1329 fn `simpleSpec`
- L1334 **export** fn `multiEvolveSpec`
- L1339 **export** fn `evolveSourceCandidates`
- L1352 **export** fn `validEvolveSources`
- L1363 **export** fn `defaultEvolveSources`
- L1387 **export** fn `evolutionBases`
- L1403 fn `matchesEvolvesFrom`
- L1412 **export** fn `canBeEvolutionSource`
- L1426 **export** fn `choosePayment`
- L1433 **export** fn `untappedPaySources`
- L1441 **export** fn `payMana`
- L1487 fn `assignCivs`
- L1505 **export** fn `altCost`
- L1527 **export** fn `altPayment`
- L1532 **export** fn `altPlaysOf`
- L1547 **export** fn `altUsable`
- L1562 **export** fn `canPlayAlt`
- L1570 **export** fn `fushigiCandidates`
- L1574 **export** fn `canPlay`
- L1578 fn `canPlayImpl`
- L1598 **export** fn `untappedManaCount`
- L1603 **export** fn `resolvingSpells`
- L1610 **export** fn `handCards`
- L1617 **export** fn `zoneList`
- L1621 **export** fn `isIdle`
- L1625 **export** fn `instancesIn`
- L1630 **export** fn `attackSwapCandidates`
- L1657 **export** fn `sClassCards`

## switch の case（`ラベル:行`）

### evalCondition
not:1171 · and:1173 · or:1175 · compare:1177 · attackedThisTurn:1182 · selfIsEvolution:1184 · summonedThisTurn:1190 · castThisTurn:1192 · turnTally:1194 · chosenDistinctNames:1204 · didNot:1208 · leftBattleThisTurn:1210 · shieldLeftThisTurn:1212 · enteredFreeThisTurn:1214 · nthAttackThisTurn:1216 · enteredNamedThisTurn:1218 · firstAttackThisTurn:1220 · crossed:1222 · entry:1226 · godLinked:1235 · shieldForce:1237 · selfPower:1241 · paidWithRace:1246 · hadUnderCost:1248 · godLinkCount:1250 · linkedWithNames:1252 · chosenSameNameAsRemembered:1257 · selfAttacking:1261 · civsInBattle:1263 · gearAttached:1275 · selfTapped:1279 · wonBattleThisTurn:1281 · selfEnteredThisTurn:1283 · attackedWithPower:1285 · subjectEnteredFree:1289 · enteredThisTurn:1291 · underCount:1295 · opponentTurn:1297 · inExtraTurn:1299 · shieldsBrokenThisTurn:1301 · playedFreeThisTurn:1303 · enteredByRevolution:1307 · usedThisTurn:1309 · chosenMatches:1311 · selfUntappedAtStart:1315 · firstTapThisTurn:1317

