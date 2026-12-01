---
tags: [codemap, generated]
generated: 2026-12-01
---
# src/core/engine/queries.ts（1464行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

ゲーム状態を読むだけの関数群（状態を変更しない）。UI・AI・エンジンで共用する。

## トップレベル

- L33 **export** fn `sealForQueries`
- L37 fn `cached`
- L47 **export** fn `def`
- L68 fn `creatureIfMet`
- L79 fn `asTamaseed`
- L87 fn `withGodLinks`
- L108 **export** fn `godLinkKinds`
- L115 **export** fn `psychicBackDef`
- L127 fn `withSouls`
- L147 fn `withSurvivors`
- L161 **export** fn `forbiddenDef`
- L185 **export** fn `isIgnored`
- L193 **export** fn `battleCards`
- L199 **export** fn `battleAndFields`
- L204 **export** fn `castleShields`
- L208 **export** fn `isCastleDef`
- L213 **export** fn `canSummonFromZone`
- L222 **export** fn `zoneSummonSource`
- L240 fn `hyperDef`
- L257 **export** fn `hyperizeCandidates`
- L275 **export** fn `manaHasAllCivs`
- L286 fn `payCivs`
- L292 **export** fn `matchFilter`
- L302 **export** fn `matchTwinSpellSide`
- L311 fn `matchFilterImpl`
- L413 **export** fn `canTapAbility`
- L420 **export** fn `gearsOn`
- L425 **export** fn `matchFace`
- L447 **export** interface `ActiveStatic`
- L454 **export** fn `activeStatics`
- L458 fn `activeStaticsImpl`
- L479 **export** fn `abilitiesIgnored`
- L495 fn `namedIgnored`
- L504 **export** fn `cardLabel`
- L521 **export** fn `shieldTriggerIgnored`
- L538 **export** fn `shieldTriggerLocked`
- L546 fn `ownerMatches`
- L550 fn `appliesToCreature`
- L560 fn `mergeKeywords`
- L574 **export** fn `keywords`
- L578 fn `keywordsImpl`
- L595 **export** fn `withoutAttackLocks`
- L601 **export** fn `ignoresAttackLocks`
- L605 **export** fn `power`
- L609 fn `powerImpl`
- L629 **export** fn `breakerCount`
- L647 fn `justDiving`
- L654 **export** fn `isUntargetable`
- L664 **export** fn `cannotBeAttacked`
- L670 **export** fn `oncePerTurnCostMods`
- L691 **export** fn `effectiveCost`
- L695 fn `effectiveCostImpl`
- L752 **export** fn `usesHyperEnergy`
- L760 **export** fn `sasageruCandidates`
- L772 **export** fn `minimalSacrifice`
- L787 **export** fn `playLimitReached`
- L802 **export** fn `isAura`
- L806 **export** fn `isCrossGear`
- L811 **export** fn `isGrCard`
- L816 **export** fn `canCross`
- L826 **export** fn `cannotLeaveNow`
- L836 **export** fn `cannotLose`
- L846 **export** fn `handProtected`
- L851 **export** fn `forcedAttackers`
- L856 **export** fn `entryBlocked`
- L867 **export** fn `useBlocked`
- L883 **export** fn `freeCross`
- L888 **export** fn `crossCost`
- L892 **export** fn `playRestriction`
- L925 **export** fn `isSummoningSick`
- L934 **export** fn `canAttackWith`
- L938 fn `canAttackWithImpl`
- L957 **export** fn `attackTargets`
- L961 fn `attackTargetsImpl`
- L998 **export** fn `blockersFor`
- L1023 **export** fn `targetCandidates`
- L1050 **export** fn `countQuantity`
- L1068 **export** fn `evalCondition`
- L1209 fn `simpleSpec`
- L1214 **export** fn `multiEvolveSpec`
- L1219 **export** fn `evolveSourceCandidates`
- L1232 **export** fn `validEvolveSources`
- L1242 **export** fn `defaultEvolveSources`
- L1255 **export** fn `evolutionBases`
- L1271 fn `matchesEvolvesFrom`
- L1280 **export** fn `canBeEvolutionSource`
- L1293 **export** fn `choosePayment`
- L1300 **export** fn `untappedPaySources`
- L1308 **export** fn `payMana`
- L1334 fn `assignCivs`
- L1352 **export** fn `altCost`
- L1367 **export** fn `altPayment`
- L1372 **export** fn `altUsable`
- L1386 **export** fn `canPlayAlt`
- L1394 **export** fn `fushigiCandidates`
- L1398 **export** fn `canPlay`
- L1402 fn `canPlayImpl`
- L1422 **export** fn `untappedManaCount`
- L1426 **export** fn `isIdle`
- L1430 **export** fn `instancesIn`
- L1435 **export** fn `attackSwapCandidates`
- L1460 **export** fn `sClassCards`

## switch の case（`ラベル:行`）

### evalCondition
not:1070 · and:1072 · or:1074 · compare:1076 · attackedThisTurn:1081 · selfIsEvolution:1083 · summonedThisTurn:1089 · castThisTurn:1091 · turnTally:1093 · chosenDistinctNames:1103 · didNot:1107 · leftBattleThisTurn:1109 · enteredFreeThisTurn:1111 · nthAttackThisTurn:1113 · enteredNamedThisTurn:1115 · firstAttackThisTurn:1117 · crossed:1119 · entry:1123 · godLinked:1132 · shieldForce:1134 · selfPower:1138 · selfAttacking:1143 · civsInBattle:1145 · gearAttached:1157 · selfTapped:1161 · wonBattleThisTurn:1163 · selfEnteredThisTurn:1165 · attackedWithPower:1167 · subjectEnteredFree:1171 · enteredThisTurn:1173 · underCount:1177 · opponentTurn:1179 · inExtraTurn:1181 · shieldsBrokenThisTurn:1183 · playedFreeThisTurn:1185 · enteredByRevolution:1189 · usedThisTurn:1191 · chosenMatches:1193 · firstTapThisTurn:1197

