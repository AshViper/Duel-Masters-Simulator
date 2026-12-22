---
tags: [codemap, generated]
generated: 2026-12-22
---
# src/core/engine/queries.ts（1593行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

ゲーム状態を読むだけの関数群（状態を変更しない）。UI・AI・エンジンで共用する。

## トップレベル

- L33 **export** fn `sealForQueries`
- L37 fn `cached`
- L47 **export** fn `def`
- L68 fn `creatureIfMet`
- L80 fn `asTamaseed`
- L88 fn `withGodLinks`
- L109 **export** fn `godLinkKinds`
- L116 **export** fn `psychicBackDef`
- L128 fn `withSouls`
- L148 fn `withSurvivors`
- L162 **export** fn `forbiddenDef`
- L186 **export** fn `isIgnored`
- L195 **export** fn `battleCards`
- L201 **export** fn `battleAndFields`
- L206 **export** fn `castleShields`
- L210 **export** fn `isCastleDef`
- L215 **export** fn `canSummonFromZone`
- L224 **export** fn `zoneSummonSource`
- L242 fn `hyperDef`
- L259 **export** fn `hyperizeCandidates`
- L277 **export** fn `manaHasAllCivs`
- L288 fn `payCivs`
- L294 **export** fn `matchFilter`
- L304 **export** fn `matchTwinSpellSide`
- L313 fn `matchFilterImpl`
- L422 **export** fn `canTapAbility`
- L429 **export** fn `gearsOn`
- L434 **export** fn `matchFace`
- L456 **export** interface `ActiveStatic`
- L463 **export** fn `activeStatics`
- L467 fn `activeStaticsImpl`
- L488 **export** fn `abilitiesIgnored`
- L496 fn `turnIgnored`
- L510 fn `permanentIgnores`
- L521 **export** fn `spellEffectsIgnored`
- L528 fn `namedIgnored`
- L537 **export** fn `cardLabel`
- L554 **export** fn `shieldTriggerIgnored`
- L571 **export** fn `shieldTriggerLocked`
- L579 fn `ownerMatches`
- L583 fn `appliesToCreature`
- L593 fn `mergeKeywords`
- L607 **export** fn `keywords`
- L611 fn `keywordsImpl`
- L628 **export** fn `withoutAttackLocks`
- L634 **export** fn `ignoresAttackLocks`
- L638 **export** fn `power`
- L642 fn `powerImpl`
- L662 **export** fn `breakerCount`
- L680 fn `justDiving`
- L687 **export** fn `isUntargetable`
- L697 **export** fn `cannotBeAttacked`
- L703 **export** fn `oncePerTurnCostMods`
- L724 **export** fn `effectiveCost`
- L728 fn `effectiveCostImpl`
- L792 fn `civFloor`
- L797 **export** fn `evolveCount`
- L802 fn `bestEvolveTotal`
- L809 **export** fn `usesHyperEnergy`
- L817 **export** fn `sasageruCandidates`
- L829 **export** fn `minimalSacrifice`
- L844 **export** fn `playLimitReached`
- L859 **export** fn `isAura`
- L863 **export** fn `isCrossGear`
- L868 **export** fn `isGrCard`
- L873 **export** fn `canCross`
- L883 **export** fn `cannotLeaveNow`
- L893 **export** fn `cannotLose`
- L903 **export** fn `handProtected`
- L908 **export** fn `forcedAttackers`
- L913 **export** fn `entryBlocked`
- L924 **export** fn `useBlocked`
- L940 **export** fn `freeCross`
- L945 **export** fn `crossCost`
- L949 **export** fn `playRestriction`
- L982 **export** fn `isSummoningSick`
- L991 **export** fn `canAttackWith`
- L995 fn `canAttackWithImpl`
- L1014 **export** fn `attackTargets`
- L1018 fn `attackTargetsImpl`
- L1055 **export** fn `blockersFor`
- L1080 **export** fn `targetCandidates`
- L1109 **export** fn `countQuantity`
- L1130 **export** fn `evalCondition`
- L1277 fn `simpleSpec`
- L1282 **export** fn `multiEvolveSpec`
- L1287 **export** fn `evolveSourceCandidates`
- L1300 **export** fn `validEvolveSources`
- L1311 **export** fn `defaultEvolveSources`
- L1335 **export** fn `evolutionBases`
- L1351 fn `matchesEvolvesFrom`
- L1360 **export** fn `canBeEvolutionSource`
- L1374 **export** fn `choosePayment`
- L1381 **export** fn `untappedPaySources`
- L1389 **export** fn `payMana`
- L1435 fn `assignCivs`
- L1453 **export** fn `altCost`
- L1475 **export** fn `altPayment`
- L1480 **export** fn `altUsable`
- L1494 **export** fn `canPlayAlt`
- L1502 **export** fn `fushigiCandidates`
- L1506 **export** fn `canPlay`
- L1510 fn `canPlayImpl`
- L1530 **export** fn `untappedManaCount`
- L1535 **export** fn `resolvingSpells`
- L1542 **export** fn `handCards`
- L1549 **export** fn `zoneList`
- L1553 **export** fn `isIdle`
- L1557 **export** fn `instancesIn`
- L1562 **export** fn `attackSwapCandidates`
- L1589 **export** fn `sClassCards`

## switch の case（`ラベル:行`）

### evalCondition
not:1132 · and:1134 · or:1136 · compare:1138 · attackedThisTurn:1143 · selfIsEvolution:1145 · summonedThisTurn:1151 · castThisTurn:1153 · turnTally:1155 · chosenDistinctNames:1165 · didNot:1169 · leftBattleThisTurn:1171 · enteredFreeThisTurn:1173 · nthAttackThisTurn:1175 · enteredNamedThisTurn:1177 · firstAttackThisTurn:1179 · crossed:1181 · entry:1185 · godLinked:1194 · shieldForce:1196 · selfPower:1200 · paidWithRace:1205 · hadUnderCost:1207 · godLinkCount:1209 · selfAttacking:1211 · civsInBattle:1213 · gearAttached:1225 · selfTapped:1229 · wonBattleThisTurn:1231 · selfEnteredThisTurn:1233 · attackedWithPower:1235 · subjectEnteredFree:1239 · enteredThisTurn:1241 · underCount:1245 · opponentTurn:1247 · inExtraTurn:1249 · shieldsBrokenThisTurn:1251 · playedFreeThisTurn:1253 · enteredByRevolution:1257 · usedThisTurn:1259 · chosenMatches:1261 · firstTapThisTurn:1265

