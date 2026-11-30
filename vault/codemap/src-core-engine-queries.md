---
tags: [codemap, generated]
generated: 2026-11-30
---
# src/core/engine/queries.ts（1368行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

ゲーム状態を読むだけの関数群（状態を変更しない）。UI・AI・エンジンで共用する。

## トップレベル

- L32 **export** fn `sealForQueries`
- L36 fn `cached`
- L46 **export** fn `def`
- L67 fn `creatureIfMet`
- L78 fn `asTamaseed`
- L86 fn `withGodLinks`
- L107 **export** fn `godLinkKinds`
- L114 **export** fn `psychicBackDef`
- L126 fn `withSouls`
- L146 fn `withSurvivors`
- L160 **export** fn `forbiddenDef`
- L184 **export** fn `isIgnored`
- L192 **export** fn `battleCards`
- L198 **export** fn `battleAndFields`
- L203 **export** fn `canSummonFromZone`
- L212 **export** fn `zoneSummonSource`
- L230 fn `hyperDef`
- L247 **export** fn `hyperizeCandidates`
- L264 **export** fn `manaHasAllCivs`
- L269 fn `payCivs`
- L275 **export** fn `matchFilter`
- L377 **export** fn `canTapAbility`
- L384 **export** fn `gearsOn`
- L389 **export** fn `matchFace`
- L411 **export** interface `ActiveStatic`
- L418 **export** fn `activeStatics`
- L422 fn `activeStaticsImpl`
- L443 **export** fn `abilitiesIgnored`
- L455 **export** fn `shieldTriggerLocked`
- L463 fn `ownerMatches`
- L467 fn `appliesToCreature`
- L477 fn `mergeKeywords`
- L491 **export** fn `keywords`
- L495 fn `keywordsImpl`
- L512 **export** fn `withoutAttackLocks`
- L518 **export** fn `ignoresAttackLocks`
- L522 **export** fn `power`
- L526 fn `powerImpl`
- L546 **export** fn `breakerCount`
- L564 fn `justDiving`
- L571 **export** fn `isUntargetable`
- L580 **export** fn `cannotBeAttacked`
- L586 **export** fn `oncePerTurnCostMods`
- L607 **export** fn `effectiveCost`
- L611 fn `effectiveCostImpl`
- L668 **export** fn `usesHyperEnergy`
- L676 **export** fn `sasageruCandidates`
- L688 **export** fn `minimalSacrifice`
- L703 **export** fn `playLimitReached`
- L718 **export** fn `isAura`
- L722 **export** fn `isCrossGear`
- L727 **export** fn `isGrCard`
- L732 **export** fn `canCross`
- L742 **export** fn `cannotLeaveNow`
- L752 **export** fn `cannotLose`
- L762 **export** fn `handProtected`
- L767 **export** fn `forcedAttackers`
- L772 **export** fn `entryBlocked`
- L783 **export** fn `useBlocked`
- L799 **export** fn `freeCross`
- L804 **export** fn `crossCost`
- L808 **export** fn `playRestriction`
- L838 **export** fn `isSummoningSick`
- L847 **export** fn `canAttackWith`
- L851 fn `canAttackWithImpl`
- L865 **export** fn `attackTargets`
- L869 fn `attackTargetsImpl`
- L905 **export** fn `blockersFor`
- L930 **export** fn `targetCandidates`
- L957 **export** fn `countQuantity`
- L975 **export** fn `evalCondition`
- L1114 fn `simpleSpec`
- L1119 **export** fn `multiEvolveSpec`
- L1124 **export** fn `evolveSourceCandidates`
- L1137 **export** fn `validEvolveSources`
- L1147 **export** fn `defaultEvolveSources`
- L1160 **export** fn `evolutionBases`
- L1176 fn `matchesEvolvesFrom`
- L1185 **export** fn `canBeEvolutionSource`
- L1198 **export** fn `choosePayment`
- L1205 **export** fn `untappedPaySources`
- L1213 **export** fn `payMana`
- L1238 fn `assignCivs`
- L1256 **export** fn `altCost`
- L1271 **export** fn `altPayment`
- L1276 **export** fn `altUsable`
- L1290 **export** fn `canPlayAlt`
- L1298 **export** fn `fushigiCandidates`
- L1302 **export** fn `canPlay`
- L1306 fn `canPlayImpl`
- L1326 **export** fn `untappedManaCount`
- L1330 **export** fn `isIdle`
- L1334 **export** fn `instancesIn`
- L1339 **export** fn `attackSwapCandidates`
- L1364 **export** fn `sClassCards`

## switch の case（`ラベル:行`）

### evalCondition
not:977 · and:979 · or:981 · compare:983 · attackedThisTurn:988 · selfIsEvolution:990 · summonedThisTurn:996 · castThisTurn:998 · turnTally:1000 · chosenDistinctNames:1010 · didNot:1014 · enteredFreeThisTurn:1016 · nthAttackThisTurn:1018 · enteredNamedThisTurn:1020 · firstAttackThisTurn:1022 · crossed:1024 · entry:1028 · godLinked:1037 · shieldForce:1039 · selfPower:1043 · selfAttacking:1048 · civsInBattle:1050 · gearAttached:1062 · selfTapped:1066 · wonBattleThisTurn:1068 · selfEnteredThisTurn:1070 · attackedWithPower:1072 · subjectEnteredFree:1076 · enteredThisTurn:1078 · underCount:1082 · opponentTurn:1084 · inExtraTurn:1086 · shieldsBrokenThisTurn:1088 · playedFreeThisTurn:1090 · enteredByRevolution:1094 · usedThisTurn:1096 · chosenMatches:1098 · firstTapThisTurn:1102

