---
tags: [codemap, generated]
generated: 2026-12-11
---
# src/core/engine/queries.ts（1532行）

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
- L1083 **export** fn `countQuantity`
- L1104 **export** fn `evalCondition`
- L1245 fn `simpleSpec`
- L1250 **export** fn `multiEvolveSpec`
- L1255 **export** fn `evolveSourceCandidates`
- L1268 **export** fn `validEvolveSources`
- L1279 **export** fn `defaultEvolveSources`
- L1303 **export** fn `evolutionBases`
- L1319 fn `matchesEvolvesFrom`
- L1328 **export** fn `canBeEvolutionSource`
- L1341 **export** fn `choosePayment`
- L1348 **export** fn `untappedPaySources`
- L1356 **export** fn `payMana`
- L1383 fn `assignCivs`
- L1401 **export** fn `altCost`
- L1416 **export** fn `altPayment`
- L1421 **export** fn `altUsable`
- L1435 **export** fn `canPlayAlt`
- L1443 **export** fn `fushigiCandidates`
- L1447 **export** fn `canPlay`
- L1451 fn `canPlayImpl`
- L1471 **export** fn `untappedManaCount`
- L1476 **export** fn `resolvingSpells`
- L1483 **export** fn `handCards`
- L1490 **export** fn `zoneList`
- L1494 **export** fn `isIdle`
- L1498 **export** fn `instancesIn`
- L1503 **export** fn `attackSwapCandidates`
- L1528 **export** fn `sClassCards`

## switch の case（`ラベル:行`）

### evalCondition
not:1106 · and:1108 · or:1110 · compare:1112 · attackedThisTurn:1117 · selfIsEvolution:1119 · summonedThisTurn:1125 · castThisTurn:1127 · turnTally:1129 · chosenDistinctNames:1139 · didNot:1143 · leftBattleThisTurn:1145 · enteredFreeThisTurn:1147 · nthAttackThisTurn:1149 · enteredNamedThisTurn:1151 · firstAttackThisTurn:1153 · crossed:1155 · entry:1159 · godLinked:1168 · shieldForce:1170 · selfPower:1174 · selfAttacking:1179 · civsInBattle:1181 · gearAttached:1193 · selfTapped:1197 · wonBattleThisTurn:1199 · selfEnteredThisTurn:1201 · attackedWithPower:1203 · subjectEnteredFree:1207 · enteredThisTurn:1209 · underCount:1213 · opponentTurn:1215 · inExtraTurn:1217 · shieldsBrokenThisTurn:1219 · playedFreeThisTurn:1221 · enteredByRevolution:1225 · usedThisTurn:1227 · chosenMatches:1229 · firstTapThisTurn:1233

