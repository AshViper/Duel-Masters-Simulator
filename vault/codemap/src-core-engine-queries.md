---
tags: [codemap, generated]
generated: 2026-11-30
---
# src/core/engine/queries.ts（1436行）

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
- L399 **export** fn `canTapAbility`
- L406 **export** fn `gearsOn`
- L411 **export** fn `matchFace`
- L433 **export** interface `ActiveStatic`
- L440 **export** fn `activeStatics`
- L444 fn `activeStaticsImpl`
- L465 **export** fn `abilitiesIgnored`
- L479 fn `namedIgnored`
- L488 **export** fn `cardLabel`
- L505 **export** fn `shieldTriggerIgnored`
- L522 **export** fn `shieldTriggerLocked`
- L530 fn `ownerMatches`
- L534 fn `appliesToCreature`
- L544 fn `mergeKeywords`
- L558 **export** fn `keywords`
- L562 fn `keywordsImpl`
- L579 **export** fn `withoutAttackLocks`
- L585 **export** fn `ignoresAttackLocks`
- L589 **export** fn `power`
- L593 fn `powerImpl`
- L613 **export** fn `breakerCount`
- L631 fn `justDiving`
- L638 **export** fn `isUntargetable`
- L647 **export** fn `cannotBeAttacked`
- L653 **export** fn `oncePerTurnCostMods`
- L674 **export** fn `effectiveCost`
- L678 fn `effectiveCostImpl`
- L735 **export** fn `usesHyperEnergy`
- L743 **export** fn `sasageruCandidates`
- L755 **export** fn `minimalSacrifice`
- L770 **export** fn `playLimitReached`
- L785 **export** fn `isAura`
- L789 **export** fn `isCrossGear`
- L794 **export** fn `isGrCard`
- L799 **export** fn `canCross`
- L809 **export** fn `cannotLeaveNow`
- L819 **export** fn `cannotLose`
- L829 **export** fn `handProtected`
- L834 **export** fn `forcedAttackers`
- L839 **export** fn `entryBlocked`
- L850 **export** fn `useBlocked`
- L866 **export** fn `freeCross`
- L871 **export** fn `crossCost`
- L875 **export** fn `playRestriction`
- L905 **export** fn `isSummoningSick`
- L914 **export** fn `canAttackWith`
- L918 fn `canAttackWithImpl`
- L932 **export** fn `attackTargets`
- L936 fn `attackTargetsImpl`
- L973 **export** fn `blockersFor`
- L998 **export** fn `targetCandidates`
- L1025 **export** fn `countQuantity`
- L1043 **export** fn `evalCondition`
- L1182 fn `simpleSpec`
- L1187 **export** fn `multiEvolveSpec`
- L1192 **export** fn `evolveSourceCandidates`
- L1205 **export** fn `validEvolveSources`
- L1215 **export** fn `defaultEvolveSources`
- L1228 **export** fn `evolutionBases`
- L1244 fn `matchesEvolvesFrom`
- L1253 **export** fn `canBeEvolutionSource`
- L1266 **export** fn `choosePayment`
- L1273 **export** fn `untappedPaySources`
- L1281 **export** fn `payMana`
- L1306 fn `assignCivs`
- L1324 **export** fn `altCost`
- L1339 **export** fn `altPayment`
- L1344 **export** fn `altUsable`
- L1358 **export** fn `canPlayAlt`
- L1366 **export** fn `fushigiCandidates`
- L1370 **export** fn `canPlay`
- L1374 fn `canPlayImpl`
- L1394 **export** fn `untappedManaCount`
- L1398 **export** fn `isIdle`
- L1402 **export** fn `instancesIn`
- L1407 **export** fn `attackSwapCandidates`
- L1432 **export** fn `sClassCards`

## switch の case（`ラベル:行`）

### evalCondition
not:1045 · and:1047 · or:1049 · compare:1051 · attackedThisTurn:1056 · selfIsEvolution:1058 · summonedThisTurn:1064 · castThisTurn:1066 · turnTally:1068 · chosenDistinctNames:1078 · didNot:1082 · enteredFreeThisTurn:1084 · nthAttackThisTurn:1086 · enteredNamedThisTurn:1088 · firstAttackThisTurn:1090 · crossed:1092 · entry:1096 · godLinked:1105 · shieldForce:1107 · selfPower:1111 · selfAttacking:1116 · civsInBattle:1118 · gearAttached:1130 · selfTapped:1134 · wonBattleThisTurn:1136 · selfEnteredThisTurn:1138 · attackedWithPower:1140 · subjectEnteredFree:1144 · enteredThisTurn:1146 · underCount:1150 · opponentTurn:1152 · inExtraTurn:1154 · shieldsBrokenThisTurn:1156 · playedFreeThisTurn:1158 · enteredByRevolution:1162 · usedThisTurn:1164 · chosenMatches:1166 · firstTapThisTurn:1170

