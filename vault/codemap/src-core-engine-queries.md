---
tags: [codemap, generated]
generated: 2026-12-08
---
# src/core/engine/queries.ts（1505行）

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
- L487 fn `turnIgnored`
- L501 fn `permanentIgnores`
- L512 **export** fn `spellEffectsIgnored`
- L519 fn `namedIgnored`
- L528 **export** fn `cardLabel`
- L545 **export** fn `shieldTriggerIgnored`
- L562 **export** fn `shieldTriggerLocked`
- L570 fn `ownerMatches`
- L574 fn `appliesToCreature`
- L584 fn `mergeKeywords`
- L598 **export** fn `keywords`
- L602 fn `keywordsImpl`
- L619 **export** fn `withoutAttackLocks`
- L625 **export** fn `ignoresAttackLocks`
- L629 **export** fn `power`
- L633 fn `powerImpl`
- L653 **export** fn `breakerCount`
- L671 fn `justDiving`
- L678 **export** fn `isUntargetable`
- L688 **export** fn `cannotBeAttacked`
- L694 **export** fn `oncePerTurnCostMods`
- L715 **export** fn `effectiveCost`
- L719 fn `effectiveCostImpl`
- L777 **export** fn `usesHyperEnergy`
- L785 **export** fn `sasageruCandidates`
- L797 **export** fn `minimalSacrifice`
- L812 **export** fn `playLimitReached`
- L827 **export** fn `isAura`
- L831 **export** fn `isCrossGear`
- L836 **export** fn `isGrCard`
- L841 **export** fn `canCross`
- L851 **export** fn `cannotLeaveNow`
- L861 **export** fn `cannotLose`
- L871 **export** fn `handProtected`
- L876 **export** fn `forcedAttackers`
- L881 **export** fn `entryBlocked`
- L892 **export** fn `useBlocked`
- L908 **export** fn `freeCross`
- L913 **export** fn `crossCost`
- L917 **export** fn `playRestriction`
- L950 **export** fn `isSummoningSick`
- L959 **export** fn `canAttackWith`
- L963 fn `canAttackWithImpl`
- L982 **export** fn `attackTargets`
- L986 fn `attackTargetsImpl`
- L1023 **export** fn `blockersFor`
- L1048 **export** fn `targetCandidates`
- L1075 **export** fn `countQuantity`
- L1096 **export** fn `evalCondition`
- L1237 fn `simpleSpec`
- L1242 **export** fn `multiEvolveSpec`
- L1247 **export** fn `evolveSourceCandidates`
- L1260 **export** fn `validEvolveSources`
- L1271 **export** fn `defaultEvolveSources`
- L1295 **export** fn `evolutionBases`
- L1311 fn `matchesEvolvesFrom`
- L1320 **export** fn `canBeEvolutionSource`
- L1333 **export** fn `choosePayment`
- L1340 **export** fn `untappedPaySources`
- L1348 **export** fn `payMana`
- L1375 fn `assignCivs`
- L1393 **export** fn `altCost`
- L1408 **export** fn `altPayment`
- L1413 **export** fn `altUsable`
- L1427 **export** fn `canPlayAlt`
- L1435 **export** fn `fushigiCandidates`
- L1439 **export** fn `canPlay`
- L1443 fn `canPlayImpl`
- L1463 **export** fn `untappedManaCount`
- L1467 **export** fn `isIdle`
- L1471 **export** fn `instancesIn`
- L1476 **export** fn `attackSwapCandidates`
- L1501 **export** fn `sClassCards`

## switch の case（`ラベル:行`）

### evalCondition
not:1098 · and:1100 · or:1102 · compare:1104 · attackedThisTurn:1109 · selfIsEvolution:1111 · summonedThisTurn:1117 · castThisTurn:1119 · turnTally:1121 · chosenDistinctNames:1131 · didNot:1135 · leftBattleThisTurn:1137 · enteredFreeThisTurn:1139 · nthAttackThisTurn:1141 · enteredNamedThisTurn:1143 · firstAttackThisTurn:1145 · crossed:1147 · entry:1151 · godLinked:1160 · shieldForce:1162 · selfPower:1166 · selfAttacking:1171 · civsInBattle:1173 · gearAttached:1185 · selfTapped:1189 · wonBattleThisTurn:1191 · selfEnteredThisTurn:1193 · attackedWithPower:1195 · subjectEnteredFree:1199 · enteredThisTurn:1201 · underCount:1205 · opponentTurn:1207 · inExtraTurn:1209 · shieldsBrokenThisTurn:1211 · playedFreeThisTurn:1213 · enteredByRevolution:1217 · usedThisTurn:1219 · chosenMatches:1221 · firstTapThisTurn:1225

