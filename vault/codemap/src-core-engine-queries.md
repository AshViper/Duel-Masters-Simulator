---
tags: [codemap, generated]
generated: 2026-12-23
---
# src/core/engine/queries.ts（1921行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

ゲーム状態を読むだけの関数群（状態を変更しない）。UI・AI・エンジンで共用する。

## トップレベル

- L34 **export** fn `sealForQueries`
- L38 fn `cached`
- L48 **export** fn `def`
- L65 fn `baseDef`
- L89 fn `creatureIfMet`
- L101 fn `asTamaseed`
- L109 fn `withGodLinks`
- L130 **export** fn `godLinkKinds`
- L137 **export** fn `psychicBackDef`
- L149 fn `withSouls`
- L169 fn `withSurvivors`
- L183 **export** fn `forbiddenDef`
- L207 **export** fn `isIgnored`
- L217 **export** fn `battleCards`
- L223 **export** fn `battleAndFields`
- L228 **export** fn `castleShields`
- L233 **export** fn `isCastleDef`
- L238 **export** fn `canSummonFromZone`
- L248 **export** fn `canChargeCard`
- L256 **export** fn `graveManaLocked`
- L262 **export** fn `zoneSummonSource`
- L282 fn `shieldCopyDef`
- L290 fn `hyperDef`
- L307 **export** fn `hyperizeCandidates`
- L325 **export** fn `manaHasAllCivs`
- L338 fn `payCivs`
- L345 fn `hasRace`
- L349 **export** fn `matchFilter`
- L359 **export** fn `matchTwinSpellSide`
- L368 fn `matchFilterImpl`
- L522 **export** fn `canTapAbility`
- L529 **export** fn `gearsOn`
- L534 **export** fn `matchFace`
- L558 **export** interface `ActiveStatic`
- L565 **export** fn `activeStatics`
- L569 fn `activeStaticsImpl`
- L592 **export** fn `abilitiesIgnored`
- L600 fn `turnIgnored`
- L614 fn `permanentIgnores`
- L625 **export** fn `spellEffectsIgnored`
- L632 fn `namedIgnored`
- L641 **export** fn `cardLabel`
- L658 **export** fn `shieldTriggerIgnored`
- L675 **export** fn `shieldTriggerLocked`
- L683 fn `ownerMatches`
- L687 fn `appliesToCreature`
- L697 fn `mergeKeywords`
- L712 **export** fn `keywords`
- L716 fn `keywordsImpl`
- L742 **export** fn `withoutAttackLocks`
- L748 **export** fn `ignoresAttackLocks`
- L752 **export** fn `power`
- L756 fn `powerImpl`
- L778 **export** fn `foeCutCandidates`
- L782 **export** fn `breakerCount`
- L802 fn `justDiving`
- L809 **export** fn `isUntargetable`
- L822 **export** fn `cannotBeAttacked`
- L828 **export** fn `oncePerTurnCostMods`
- L849 **export** fn `effectiveCost`
- L857 fn `effectiveCostImpl`
- L938 fn `civFloor`
- L943 **export** fn `evolveCount`
- L948 fn `bestEvolveTotal`
- L955 **export** fn `usesHyperEnergy`
- L967 **export** fn `sasageruCandidates`
- L979 **export** fn `minimalSacrifice`
- L994 **export** fn `playLimitReached`
- L1009 **export** fn `isAura`
- L1013 **export** fn `isCrossGear`
- L1018 **export** fn `isGrCard`
- L1023 **export** fn `canCross`
- L1033 **export** fn `cannotLeaveNow`
- L1043 **export** fn `cannotLose`
- L1053 **export** fn `handProtected`
- L1058 **export** fn `forcedAttackers`
- L1064 **export** fn `entryBlocked`
- L1081 **export** fn `useBlocked`
- L1100 **export** fn `freeCross`
- L1105 **export** fn `crossCost`
- L1117 **export** fn `crossPayment`
- L1122 **export** fn `playRestriction`
- L1159 **export** fn `isSummoningSick`
- L1168 **export** fn `canAttackWith`
- L1172 fn `canAttackWithImpl`
- L1191 **export** fn `attackTargets`
- L1199 fn `attackTargetsImpl`
- L1246 **export** fn `blockersFor`
- L1276 fn `wantsPermanent`
- L1280 **export** fn `targetCandidates`
- L1309 **export** fn `countQuantity`
- L1339 **export** fn `evalCondition`
- L1554 fn `simpleSpec`
- L1559 **export** fn `multiEvolveSpec`
- L1564 **export** fn `evolveSourceCandidates`
- L1582 fn `slotsMatch`
- L1588 **export** fn `validEvolveSources`
- L1600 **export** fn `defaultEvolveSources`
- L1628 **export** fn `evolutionBases`
- L1646 fn `matchesEvolvesFrom`
- L1655 **export** fn `canBeEvolutionSource`
- L1669 **export** fn `choosePayment`
- L1676 **export** fn `untappedPaySources`
- L1684 **export** fn `manaNumber`
- L1690 **export** fn `payMana`
- L1742 fn `assignCivs`
- L1760 **export** fn `altCost`
- L1783 **export** fn `altPayment`
- L1788 **export** fn `altPlaysOf`
- L1805 **export** fn `altUsable`
- L1821 **export** fn `canPlayAlt`
- L1829 **export** fn `fushigiCandidates`
- L1833 **export** fn `canPlay`
- L1837 fn `canPlayImpl`
- L1858 **export** fn `untappedManaCount`
- L1863 **export** fn `resolvingSpells`
- L1870 **export** fn `handCards`
- L1877 **export** fn `zoneList`
- L1881 **export** fn `isIdle`
- L1885 **export** fn `instancesIn`
- L1890 **export** fn `attackSwapCandidates`
- L1917 **export** fn `sClassCards`

## switch の case（`ラベル:行`）

### evalCondition
not:1341 · and:1343 · or:1345 · compare:1347 · attackedThisTurn:1352 · linkedWith:1354 · extraTurnNow:1360 · selfIsEvolution:1362 · summonedThisTurn:1368 · castThisTurn:1370 · turnTally:1372 · chosenDistinctNames:1386 · didNot:1390 · leftBattleThisTurn:1392 · shieldLeftThisTurn:1394 · gravePutThisTurn:1396 · enteredFreeThisTurn:1398 · nthAttackThisTurn:1400 · enteredNamedThisTurn:1402 · firstAttackThisTurn:1404 · crossed:1406 · entry:1410 · godLinked:1419 · shieldForce:1421 · selfPower:1425 · paidWithRace:1430 · hadUnderCost:1432 · godLinkCount:1434 · selfMatches:1436 · attackingPlayer:1438 · shieldAddedThisTurn:1440 · discardedThisTurn:1442 · destroyedThisTurn:1444 · attackingCreature:1446 · abareAttack:1448 · firstOwnDestroyed:1452 · selfAttacking:1454 · civsInBattle:1456 · gearAttached:1468 · ownPowerLargest:1472 · underHas:1476 · leftTapped:1478 · manaMoreThanFoe:1480 · soulKinds:1482 · ownFirstTurn:1484 · battleWinsThisTurn:1486 · brokeShieldThisTurn:1488 · selfTapped:1490 · wonBattleThisTurn:1492 · selfEnteredThisTurn:1494 · attackedWithPower:1496 · subjectEnteredFree:1500 · enteredThisTurn:1502 · hasAura:1506 · olCrossed:1508 · underCount:1512 · opponentTurn:1514 · inExtraTurn:1516 · shieldsBrokenThisTurn:1518 · playedFreeThisTurn:1520 · enteredByRevolution:1524 · usedThisTurn:1526 · chosenMatches:1528 · selfEnteredByAlt:1532 · selfHyper:1534 · selfSealed:1536 · manaPutThisTurn:1538 · selfUntappedAtStart:1540 · firstTapThisTurn:1542

