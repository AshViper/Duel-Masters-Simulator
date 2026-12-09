---
tags: [codemap, generated]
generated: 2026-12-09
---
# src/core/engine/queries.ts（1506行）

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
- L414 **export** fn `canTapAbility`
- L421 **export** fn `gearsOn`
- L426 **export** fn `matchFace`
- L448 **export** interface `ActiveStatic`
- L455 **export** fn `activeStatics`
- L459 fn `activeStaticsImpl`
- L480 **export** fn `abilitiesIgnored`
- L488 fn `turnIgnored`
- L502 fn `permanentIgnores`
- L513 **export** fn `spellEffectsIgnored`
- L520 fn `namedIgnored`
- L529 **export** fn `cardLabel`
- L546 **export** fn `shieldTriggerIgnored`
- L563 **export** fn `shieldTriggerLocked`
- L571 fn `ownerMatches`
- L575 fn `appliesToCreature`
- L585 fn `mergeKeywords`
- L599 **export** fn `keywords`
- L603 fn `keywordsImpl`
- L620 **export** fn `withoutAttackLocks`
- L626 **export** fn `ignoresAttackLocks`
- L630 **export** fn `power`
- L634 fn `powerImpl`
- L654 **export** fn `breakerCount`
- L672 fn `justDiving`
- L679 **export** fn `isUntargetable`
- L689 **export** fn `cannotBeAttacked`
- L695 **export** fn `oncePerTurnCostMods`
- L716 **export** fn `effectiveCost`
- L720 fn `effectiveCostImpl`
- L778 **export** fn `usesHyperEnergy`
- L786 **export** fn `sasageruCandidates`
- L798 **export** fn `minimalSacrifice`
- L813 **export** fn `playLimitReached`
- L828 **export** fn `isAura`
- L832 **export** fn `isCrossGear`
- L837 **export** fn `isGrCard`
- L842 **export** fn `canCross`
- L852 **export** fn `cannotLeaveNow`
- L862 **export** fn `cannotLose`
- L872 **export** fn `handProtected`
- L877 **export** fn `forcedAttackers`
- L882 **export** fn `entryBlocked`
- L893 **export** fn `useBlocked`
- L909 **export** fn `freeCross`
- L914 **export** fn `crossCost`
- L918 **export** fn `playRestriction`
- L951 **export** fn `isSummoningSick`
- L960 **export** fn `canAttackWith`
- L964 fn `canAttackWithImpl`
- L983 **export** fn `attackTargets`
- L987 fn `attackTargetsImpl`
- L1024 **export** fn `blockersFor`
- L1049 **export** fn `targetCandidates`
- L1076 **export** fn `countQuantity`
- L1097 **export** fn `evalCondition`
- L1238 fn `simpleSpec`
- L1243 **export** fn `multiEvolveSpec`
- L1248 **export** fn `evolveSourceCandidates`
- L1261 **export** fn `validEvolveSources`
- L1272 **export** fn `defaultEvolveSources`
- L1296 **export** fn `evolutionBases`
- L1312 fn `matchesEvolvesFrom`
- L1321 **export** fn `canBeEvolutionSource`
- L1334 **export** fn `choosePayment`
- L1341 **export** fn `untappedPaySources`
- L1349 **export** fn `payMana`
- L1376 fn `assignCivs`
- L1394 **export** fn `altCost`
- L1409 **export** fn `altPayment`
- L1414 **export** fn `altUsable`
- L1428 **export** fn `canPlayAlt`
- L1436 **export** fn `fushigiCandidates`
- L1440 **export** fn `canPlay`
- L1444 fn `canPlayImpl`
- L1464 **export** fn `untappedManaCount`
- L1468 **export** fn `isIdle`
- L1472 **export** fn `instancesIn`
- L1477 **export** fn `attackSwapCandidates`
- L1502 **export** fn `sClassCards`

## switch の case（`ラベル:行`）

### evalCondition
not:1099 · and:1101 · or:1103 · compare:1105 · attackedThisTurn:1110 · selfIsEvolution:1112 · summonedThisTurn:1118 · castThisTurn:1120 · turnTally:1122 · chosenDistinctNames:1132 · didNot:1136 · leftBattleThisTurn:1138 · enteredFreeThisTurn:1140 · nthAttackThisTurn:1142 · enteredNamedThisTurn:1144 · firstAttackThisTurn:1146 · crossed:1148 · entry:1152 · godLinked:1161 · shieldForce:1163 · selfPower:1167 · selfAttacking:1172 · civsInBattle:1174 · gearAttached:1186 · selfTapped:1190 · wonBattleThisTurn:1192 · selfEnteredThisTurn:1194 · attackedWithPower:1196 · subjectEnteredFree:1200 · enteredThisTurn:1202 · underCount:1206 · opponentTurn:1208 · inExtraTurn:1210 · shieldsBrokenThisTurn:1212 · playedFreeThisTurn:1214 · enteredByRevolution:1218 · usedThisTurn:1220 · chosenMatches:1222 · firstTapThisTurn:1226

