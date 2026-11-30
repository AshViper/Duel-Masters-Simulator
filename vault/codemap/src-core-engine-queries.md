---
tags: [codemap, generated]
generated: 2026-11-30
---
# src/core/engine/queries.ts（1450行）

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
- L483 fn `namedIgnored`
- L492 **export** fn `cardLabel`
- L509 **export** fn `shieldTriggerIgnored`
- L526 **export** fn `shieldTriggerLocked`
- L534 fn `ownerMatches`
- L538 fn `appliesToCreature`
- L548 fn `mergeKeywords`
- L562 **export** fn `keywords`
- L566 fn `keywordsImpl`
- L583 **export** fn `withoutAttackLocks`
- L589 **export** fn `ignoresAttackLocks`
- L593 **export** fn `power`
- L597 fn `powerImpl`
- L617 **export** fn `breakerCount`
- L635 fn `justDiving`
- L642 **export** fn `isUntargetable`
- L652 **export** fn `cannotBeAttacked`
- L658 **export** fn `oncePerTurnCostMods`
- L679 **export** fn `effectiveCost`
- L683 fn `effectiveCostImpl`
- L740 **export** fn `usesHyperEnergy`
- L748 **export** fn `sasageruCandidates`
- L760 **export** fn `minimalSacrifice`
- L775 **export** fn `playLimitReached`
- L790 **export** fn `isAura`
- L794 **export** fn `isCrossGear`
- L799 **export** fn `isGrCard`
- L804 **export** fn `canCross`
- L814 **export** fn `cannotLeaveNow`
- L824 **export** fn `cannotLose`
- L834 **export** fn `handProtected`
- L839 **export** fn `forcedAttackers`
- L844 **export** fn `entryBlocked`
- L855 **export** fn `useBlocked`
- L871 **export** fn `freeCross`
- L876 **export** fn `crossCost`
- L880 **export** fn `playRestriction`
- L912 **export** fn `isSummoningSick`
- L921 **export** fn `canAttackWith`
- L925 fn `canAttackWithImpl`
- L944 **export** fn `attackTargets`
- L948 fn `attackTargetsImpl`
- L985 **export** fn `blockersFor`
- L1010 **export** fn `targetCandidates`
- L1037 **export** fn `countQuantity`
- L1055 **export** fn `evalCondition`
- L1196 fn `simpleSpec`
- L1201 **export** fn `multiEvolveSpec`
- L1206 **export** fn `evolveSourceCandidates`
- L1219 **export** fn `validEvolveSources`
- L1229 **export** fn `defaultEvolveSources`
- L1242 **export** fn `evolutionBases`
- L1258 fn `matchesEvolvesFrom`
- L1267 **export** fn `canBeEvolutionSource`
- L1280 **export** fn `choosePayment`
- L1287 **export** fn `untappedPaySources`
- L1295 **export** fn `payMana`
- L1320 fn `assignCivs`
- L1338 **export** fn `altCost`
- L1353 **export** fn `altPayment`
- L1358 **export** fn `altUsable`
- L1372 **export** fn `canPlayAlt`
- L1380 **export** fn `fushigiCandidates`
- L1384 **export** fn `canPlay`
- L1388 fn `canPlayImpl`
- L1408 **export** fn `untappedManaCount`
- L1412 **export** fn `isIdle`
- L1416 **export** fn `instancesIn`
- L1421 **export** fn `attackSwapCandidates`
- L1446 **export** fn `sClassCards`

## switch の case（`ラベル:行`）

### evalCondition
not:1057 · and:1059 · or:1061 · compare:1063 · attackedThisTurn:1068 · selfIsEvolution:1070 · summonedThisTurn:1076 · castThisTurn:1078 · turnTally:1080 · chosenDistinctNames:1090 · didNot:1094 · leftBattleThisTurn:1096 · enteredFreeThisTurn:1098 · nthAttackThisTurn:1100 · enteredNamedThisTurn:1102 · firstAttackThisTurn:1104 · crossed:1106 · entry:1110 · godLinked:1119 · shieldForce:1121 · selfPower:1125 · selfAttacking:1130 · civsInBattle:1132 · gearAttached:1144 · selfTapped:1148 · wonBattleThisTurn:1150 · selfEnteredThisTurn:1152 · attackedWithPower:1154 · subjectEnteredFree:1158 · enteredThisTurn:1160 · underCount:1164 · opponentTurn:1166 · inExtraTurn:1168 · shieldsBrokenThisTurn:1170 · playedFreeThisTurn:1172 · enteredByRevolution:1176 · usedThisTurn:1178 · chosenMatches:1180 · firstTapThisTurn:1184

