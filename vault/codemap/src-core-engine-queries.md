---
tags: [codemap, generated]
generated: 2026-11-30
---
# src/core/engine/queries.ts（1440行）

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
- L274 **export** fn `manaHasAllCivs`
- L282 fn `payCivs`
- L288 **export** fn `matchFilter`
- L299 fn `matchFilterImpl`
- L401 **export** fn `canTapAbility`
- L408 **export** fn `gearsOn`
- L413 **export** fn `matchFace`
- L435 **export** interface `ActiveStatic`
- L442 **export** fn `activeStatics`
- L446 fn `activeStaticsImpl`
- L467 **export** fn `abilitiesIgnored`
- L481 fn `namedIgnored`
- L490 **export** fn `cardLabel`
- L507 **export** fn `shieldTriggerIgnored`
- L524 **export** fn `shieldTriggerLocked`
- L532 fn `ownerMatches`
- L536 fn `appliesToCreature`
- L546 fn `mergeKeywords`
- L560 **export** fn `keywords`
- L564 fn `keywordsImpl`
- L581 **export** fn `withoutAttackLocks`
- L587 **export** fn `ignoresAttackLocks`
- L591 **export** fn `power`
- L595 fn `powerImpl`
- L615 **export** fn `breakerCount`
- L633 fn `justDiving`
- L640 **export** fn `isUntargetable`
- L649 **export** fn `cannotBeAttacked`
- L655 **export** fn `oncePerTurnCostMods`
- L676 **export** fn `effectiveCost`
- L680 fn `effectiveCostImpl`
- L737 **export** fn `usesHyperEnergy`
- L745 **export** fn `sasageruCandidates`
- L757 **export** fn `minimalSacrifice`
- L772 **export** fn `playLimitReached`
- L787 **export** fn `isAura`
- L791 **export** fn `isCrossGear`
- L796 **export** fn `isGrCard`
- L801 **export** fn `canCross`
- L811 **export** fn `cannotLeaveNow`
- L821 **export** fn `cannotLose`
- L831 **export** fn `handProtected`
- L836 **export** fn `forcedAttackers`
- L841 **export** fn `entryBlocked`
- L852 **export** fn `useBlocked`
- L868 **export** fn `freeCross`
- L873 **export** fn `crossCost`
- L877 **export** fn `playRestriction`
- L909 **export** fn `isSummoningSick`
- L918 **export** fn `canAttackWith`
- L922 fn `canAttackWithImpl`
- L936 **export** fn `attackTargets`
- L940 fn `attackTargetsImpl`
- L977 **export** fn `blockersFor`
- L1002 **export** fn `targetCandidates`
- L1029 **export** fn `countQuantity`
- L1047 **export** fn `evalCondition`
- L1186 fn `simpleSpec`
- L1191 **export** fn `multiEvolveSpec`
- L1196 **export** fn `evolveSourceCandidates`
- L1209 **export** fn `validEvolveSources`
- L1219 **export** fn `defaultEvolveSources`
- L1232 **export** fn `evolutionBases`
- L1248 fn `matchesEvolvesFrom`
- L1257 **export** fn `canBeEvolutionSource`
- L1270 **export** fn `choosePayment`
- L1277 **export** fn `untappedPaySources`
- L1285 **export** fn `payMana`
- L1310 fn `assignCivs`
- L1328 **export** fn `altCost`
- L1343 **export** fn `altPayment`
- L1348 **export** fn `altUsable`
- L1362 **export** fn `canPlayAlt`
- L1370 **export** fn `fushigiCandidates`
- L1374 **export** fn `canPlay`
- L1378 fn `canPlayImpl`
- L1398 **export** fn `untappedManaCount`
- L1402 **export** fn `isIdle`
- L1406 **export** fn `instancesIn`
- L1411 **export** fn `attackSwapCandidates`
- L1436 **export** fn `sClassCards`

## switch の case（`ラベル:行`）

### evalCondition
not:1049 · and:1051 · or:1053 · compare:1055 · attackedThisTurn:1060 · selfIsEvolution:1062 · summonedThisTurn:1068 · castThisTurn:1070 · turnTally:1072 · chosenDistinctNames:1082 · didNot:1086 · enteredFreeThisTurn:1088 · nthAttackThisTurn:1090 · enteredNamedThisTurn:1092 · firstAttackThisTurn:1094 · crossed:1096 · entry:1100 · godLinked:1109 · shieldForce:1111 · selfPower:1115 · selfAttacking:1120 · civsInBattle:1122 · gearAttached:1134 · selfTapped:1138 · wonBattleThisTurn:1140 · selfEnteredThisTurn:1142 · attackedWithPower:1144 · subjectEnteredFree:1148 · enteredThisTurn:1150 · underCount:1154 · opponentTurn:1156 · inExtraTurn:1158 · shieldsBrokenThisTurn:1160 · playedFreeThisTurn:1162 · enteredByRevolution:1166 · usedThisTurn:1168 · chosenMatches:1170 · firstTapThisTurn:1174

