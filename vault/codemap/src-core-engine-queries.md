---
tags: [codemap, generated]
generated: 2026-12-09
---
# src/core/engine/queries.ts（1511行）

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
- L194 **export** fn `battleCards`
- L200 **export** fn `battleAndFields`
- L205 **export** fn `castleShields`
- L209 **export** fn `isCastleDef`
- L214 **export** fn `canSummonFromZone`
- L223 **export** fn `zoneSummonSource`
- L241 fn `hyperDef`
- L258 **export** fn `hyperizeCandidates`
- L276 **export** fn `manaHasAllCivs`
- L287 fn `payCivs`
- L293 **export** fn `matchFilter`
- L303 **export** fn `matchTwinSpellSide`
- L312 fn `matchFilterImpl`
- L419 **export** fn `canTapAbility`
- L426 **export** fn `gearsOn`
- L431 **export** fn `matchFace`
- L453 **export** interface `ActiveStatic`
- L460 **export** fn `activeStatics`
- L464 fn `activeStaticsImpl`
- L485 **export** fn `abilitiesIgnored`
- L493 fn `turnIgnored`
- L507 fn `permanentIgnores`
- L518 **export** fn `spellEffectsIgnored`
- L525 fn `namedIgnored`
- L534 **export** fn `cardLabel`
- L551 **export** fn `shieldTriggerIgnored`
- L568 **export** fn `shieldTriggerLocked`
- L576 fn `ownerMatches`
- L580 fn `appliesToCreature`
- L590 fn `mergeKeywords`
- L604 **export** fn `keywords`
- L608 fn `keywordsImpl`
- L625 **export** fn `withoutAttackLocks`
- L631 **export** fn `ignoresAttackLocks`
- L635 **export** fn `power`
- L639 fn `powerImpl`
- L659 **export** fn `breakerCount`
- L677 fn `justDiving`
- L684 **export** fn `isUntargetable`
- L694 **export** fn `cannotBeAttacked`
- L700 **export** fn `oncePerTurnCostMods`
- L721 **export** fn `effectiveCost`
- L725 fn `effectiveCostImpl`
- L783 **export** fn `usesHyperEnergy`
- L791 **export** fn `sasageruCandidates`
- L803 **export** fn `minimalSacrifice`
- L818 **export** fn `playLimitReached`
- L833 **export** fn `isAura`
- L837 **export** fn `isCrossGear`
- L842 **export** fn `isGrCard`
- L847 **export** fn `canCross`
- L857 **export** fn `cannotLeaveNow`
- L867 **export** fn `cannotLose`
- L877 **export** fn `handProtected`
- L882 **export** fn `forcedAttackers`
- L887 **export** fn `entryBlocked`
- L898 **export** fn `useBlocked`
- L914 **export** fn `freeCross`
- L919 **export** fn `crossCost`
- L923 **export** fn `playRestriction`
- L956 **export** fn `isSummoningSick`
- L965 **export** fn `canAttackWith`
- L969 fn `canAttackWithImpl`
- L988 **export** fn `attackTargets`
- L992 fn `attackTargetsImpl`
- L1029 **export** fn `blockersFor`
- L1054 **export** fn `targetCandidates`
- L1081 **export** fn `countQuantity`
- L1102 **export** fn `evalCondition`
- L1243 fn `simpleSpec`
- L1248 **export** fn `multiEvolveSpec`
- L1253 **export** fn `evolveSourceCandidates`
- L1266 **export** fn `validEvolveSources`
- L1277 **export** fn `defaultEvolveSources`
- L1301 **export** fn `evolutionBases`
- L1317 fn `matchesEvolvesFrom`
- L1326 **export** fn `canBeEvolutionSource`
- L1339 **export** fn `choosePayment`
- L1346 **export** fn `untappedPaySources`
- L1354 **export** fn `payMana`
- L1381 fn `assignCivs`
- L1399 **export** fn `altCost`
- L1414 **export** fn `altPayment`
- L1419 **export** fn `altUsable`
- L1433 **export** fn `canPlayAlt`
- L1441 **export** fn `fushigiCandidates`
- L1445 **export** fn `canPlay`
- L1449 fn `canPlayImpl`
- L1469 **export** fn `untappedManaCount`
- L1473 **export** fn `isIdle`
- L1477 **export** fn `instancesIn`
- L1482 **export** fn `attackSwapCandidates`
- L1507 **export** fn `sClassCards`

## switch の case（`ラベル:行`）

### evalCondition
not:1104 · and:1106 · or:1108 · compare:1110 · attackedThisTurn:1115 · selfIsEvolution:1117 · summonedThisTurn:1123 · castThisTurn:1125 · turnTally:1127 · chosenDistinctNames:1137 · didNot:1141 · leftBattleThisTurn:1143 · enteredFreeThisTurn:1145 · nthAttackThisTurn:1147 · enteredNamedThisTurn:1149 · firstAttackThisTurn:1151 · crossed:1153 · entry:1157 · godLinked:1166 · shieldForce:1168 · selfPower:1172 · selfAttacking:1177 · civsInBattle:1179 · gearAttached:1191 · selfTapped:1195 · wonBattleThisTurn:1197 · selfEnteredThisTurn:1199 · attackedWithPower:1201 · subjectEnteredFree:1205 · enteredThisTurn:1207 · underCount:1211 · opponentTurn:1213 · inExtraTurn:1215 · shieldsBrokenThisTurn:1217 · playedFreeThisTurn:1219 · enteredByRevolution:1223 · usedThisTurn:1225 · chosenMatches:1227 · firstTapThisTurn:1231

