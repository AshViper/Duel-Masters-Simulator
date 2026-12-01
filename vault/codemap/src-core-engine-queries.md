---
tags: [codemap, generated]
generated: 2026-12-01
---
# src/core/engine/queries.ts（1501行）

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
- L1093 **export** fn `evalCondition`
- L1234 fn `simpleSpec`
- L1239 **export** fn `multiEvolveSpec`
- L1244 **export** fn `evolveSourceCandidates`
- L1257 **export** fn `validEvolveSources`
- L1268 **export** fn `defaultEvolveSources`
- L1292 **export** fn `evolutionBases`
- L1308 fn `matchesEvolvesFrom`
- L1317 **export** fn `canBeEvolutionSource`
- L1330 **export** fn `choosePayment`
- L1337 **export** fn `untappedPaySources`
- L1345 **export** fn `payMana`
- L1371 fn `assignCivs`
- L1389 **export** fn `altCost`
- L1404 **export** fn `altPayment`
- L1409 **export** fn `altUsable`
- L1423 **export** fn `canPlayAlt`
- L1431 **export** fn `fushigiCandidates`
- L1435 **export** fn `canPlay`
- L1439 fn `canPlayImpl`
- L1459 **export** fn `untappedManaCount`
- L1463 **export** fn `isIdle`
- L1467 **export** fn `instancesIn`
- L1472 **export** fn `attackSwapCandidates`
- L1497 **export** fn `sClassCards`

## switch の case（`ラベル:行`）

### evalCondition
not:1095 · and:1097 · or:1099 · compare:1101 · attackedThisTurn:1106 · selfIsEvolution:1108 · summonedThisTurn:1114 · castThisTurn:1116 · turnTally:1118 · chosenDistinctNames:1128 · didNot:1132 · leftBattleThisTurn:1134 · enteredFreeThisTurn:1136 · nthAttackThisTurn:1138 · enteredNamedThisTurn:1140 · firstAttackThisTurn:1142 · crossed:1144 · entry:1148 · godLinked:1157 · shieldForce:1159 · selfPower:1163 · selfAttacking:1168 · civsInBattle:1170 · gearAttached:1182 · selfTapped:1186 · wonBattleThisTurn:1188 · selfEnteredThisTurn:1190 · attackedWithPower:1192 · subjectEnteredFree:1196 · enteredThisTurn:1198 · underCount:1202 · opponentTurn:1204 · inExtraTurn:1206 · shieldsBrokenThisTurn:1208 · playedFreeThisTurn:1210 · enteredByRevolution:1214 · usedThisTurn:1216 · chosenMatches:1218 · firstTapThisTurn:1222

