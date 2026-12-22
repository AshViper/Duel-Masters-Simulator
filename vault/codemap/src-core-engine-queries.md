---
tags: [codemap, generated]
generated: 2026-12-22
---
# src/core/engine/queries.ts（1569行）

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
- L788 **export** fn `usesHyperEnergy`
- L796 **export** fn `sasageruCandidates`
- L808 **export** fn `minimalSacrifice`
- L823 **export** fn `playLimitReached`
- L838 **export** fn `isAura`
- L842 **export** fn `isCrossGear`
- L847 **export** fn `isGrCard`
- L852 **export** fn `canCross`
- L862 **export** fn `cannotLeaveNow`
- L872 **export** fn `cannotLose`
- L882 **export** fn `handProtected`
- L887 **export** fn `forcedAttackers`
- L892 **export** fn `entryBlocked`
- L903 **export** fn `useBlocked`
- L919 **export** fn `freeCross`
- L924 **export** fn `crossCost`
- L928 **export** fn `playRestriction`
- L961 **export** fn `isSummoningSick`
- L970 **export** fn `canAttackWith`
- L974 fn `canAttackWithImpl`
- L993 **export** fn `attackTargets`
- L997 fn `attackTargetsImpl`
- L1034 **export** fn `blockersFor`
- L1059 **export** fn `targetCandidates`
- L1088 **export** fn `countQuantity`
- L1109 **export** fn `evalCondition`
- L1256 fn `simpleSpec`
- L1261 **export** fn `multiEvolveSpec`
- L1266 **export** fn `evolveSourceCandidates`
- L1279 **export** fn `validEvolveSources`
- L1290 **export** fn `defaultEvolveSources`
- L1314 **export** fn `evolutionBases`
- L1330 fn `matchesEvolvesFrom`
- L1339 **export** fn `canBeEvolutionSource`
- L1352 **export** fn `choosePayment`
- L1359 **export** fn `untappedPaySources`
- L1367 **export** fn `payMana`
- L1413 fn `assignCivs`
- L1431 **export** fn `altCost`
- L1451 **export** fn `altPayment`
- L1456 **export** fn `altUsable`
- L1470 **export** fn `canPlayAlt`
- L1478 **export** fn `fushigiCandidates`
- L1482 **export** fn `canPlay`
- L1486 fn `canPlayImpl`
- L1506 **export** fn `untappedManaCount`
- L1511 **export** fn `resolvingSpells`
- L1518 **export** fn `handCards`
- L1525 **export** fn `zoneList`
- L1529 **export** fn `isIdle`
- L1533 **export** fn `instancesIn`
- L1538 **export** fn `attackSwapCandidates`
- L1565 **export** fn `sClassCards`

## switch の case（`ラベル:行`）

### evalCondition
not:1111 · and:1113 · or:1115 · compare:1117 · attackedThisTurn:1122 · selfIsEvolution:1124 · summonedThisTurn:1130 · castThisTurn:1132 · turnTally:1134 · chosenDistinctNames:1144 · didNot:1148 · leftBattleThisTurn:1150 · enteredFreeThisTurn:1152 · nthAttackThisTurn:1154 · enteredNamedThisTurn:1156 · firstAttackThisTurn:1158 · crossed:1160 · entry:1164 · godLinked:1173 · shieldForce:1175 · selfPower:1179 · paidWithRace:1184 · hadUnderCost:1186 · godLinkCount:1188 · selfAttacking:1190 · civsInBattle:1192 · gearAttached:1204 · selfTapped:1208 · wonBattleThisTurn:1210 · selfEnteredThisTurn:1212 · attackedWithPower:1214 · subjectEnteredFree:1218 · enteredThisTurn:1220 · underCount:1224 · opponentTurn:1226 · inExtraTurn:1228 · shieldsBrokenThisTurn:1230 · playedFreeThisTurn:1232 · enteredByRevolution:1236 · usedThisTurn:1238 · chosenMatches:1240 · firstTapThisTurn:1244

