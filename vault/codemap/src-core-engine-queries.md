---
tags: [codemap, generated]
generated: 2026-12-23
---
# src/core/engine/queries.ts（2064行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

ゲーム状態を読むだけの関数群（状態を変更しない）。UI・AI・エンジンで共用する。

## トップレベル

- L35 **export** fn `sealForQueries`
- L39 fn `cached`
- L49 **export** fn `def`
- L84 fn `baseDef`
- L111 fn `creatureIfMet`
- L123 fn `asTamaseed`
- L131 fn `withGodLinks`
- L152 **export** fn `godLinkKinds`
- L159 **export** fn `psychicBackDef`
- L170 fn `asSoul`
- L178 fn `withSouls`
- L198 fn `withSurvivors`
- L214 **export** fn `forbiddenDef`
- L238 **export** fn `isIgnored`
- L248 **export** fn `battleCards`
- L254 **export** fn `battleAndFields`
- L259 **export** fn `castleShields`
- L264 **export** fn `isCastleDef`
- L269 **export** fn `canSummonFromZone`
- L279 **export** fn `canChargeCard`
- L287 **export** fn `graveManaLocked`
- L293 **export** fn `zoneSummonSource`
- L313 fn `shieldCopyDef`
- L321 fn `hyperDef`
- L338 **export** fn `hyperizeCandidates`
- L356 **export** fn `manaHasAllCivs`
- L369 fn `payCivs`
- L376 fn `hasRace`
- L380 **export** fn `matchFilter`
- L390 **export** fn `matchTwinSpellSide`
- L399 fn `matchFilterImpl`
- L564 **export** fn `canTapAbility`
- L571 **export** fn `gearsOn`
- L576 **export** fn `matchFace`
- L600 **export** interface `ActiveStatic`
- L607 **export** fn `activeStatics`
- L611 fn `activeStaticsImpl`
- L634 **export** fn `abilitiesIgnored`
- L644 fn `faceUpShieldsIgnored`
- L648 fn `turnIgnored`
- L662 fn `permanentIgnores`
- L673 **export** fn `spellEffectsIgnored`
- L680 fn `namedIgnored`
- L689 **export** fn `cardLabel`
- L706 **export** fn `shieldTriggerIgnored`
- L723 **export** fn `shieldTriggerLocked`
- L731 fn `ownerMatches`
- L735 fn `appliesToCreature`
- L745 fn `mergeKeywords`
- L760 **export** fn `keywords`
- L764 fn `keywordsImpl`
- L791 **export** fn `withoutAttackLocks`
- L797 **export** fn `ignoresAttackLocks`
- L801 **export** fn `power`
- L805 fn `powerImpl`
- L828 **export** fn `foeCutCandidates`
- L832 **export** fn `breakerCount`
- L852 fn `justDiving`
- L859 **export** fn `isUntargetable`
- L874 **export** fn `cannotBeAttacked`
- L880 **export** fn `oncePerTurnCostMods`
- L901 **export** fn `effectiveCost`
- L909 fn `effectiveCostImpl`
- L1005 fn `civFloor`
- L1010 **export** fn `evolveCount`
- L1015 fn `bestEvolveTotal`
- L1022 **export** fn `tapDiscount`
- L1028 **export** fn `usesHyperEnergy`
- L1040 **export** fn `sasageruCandidates`
- L1052 **export** fn `minimalSacrifice`
- L1067 **export** fn `playLimitReached`
- L1082 **export** fn `isAura`
- L1086 **export** fn `isCrossGear`
- L1091 **export** fn `isGrCard`
- L1096 **export** fn `canCross`
- L1106 **export** fn `cannotLeaveNow`
- L1117 **export** fn `cannotLose`
- L1127 **export** fn `handProtected`
- L1132 **export** fn `forcedAttackers`
- L1138 **export** fn `entryBlocked`
- L1156 **export** fn `useBlocked`
- L1176 **export** fn `freeCross`
- L1181 **export** fn `crossCost`
- L1193 **export** fn `crossPayment`
- L1203 **export** fn `playRestriction`
- L1242 **export** fn `isSummoningSick`
- L1251 **export** fn `canAttackWith`
- L1255 fn `canAttackWithImpl`
- L1274 **export** fn `attackTargets`
- L1282 fn `attackTargetsImpl`
- L1329 **export** fn `blockersFor`
- L1359 fn `wantsPermanent`
- L1363 **export** fn `targetCandidates`
- L1392 **export** fn `countQuantity`
- L1427 **export** fn `evalCondition`
- L1656 fn `simpleSpec`
- L1661 **export** fn `multiEvolveSpec`
- L1666 **export** fn `evolveSourceCandidates`
- L1684 fn `slotsMatch`
- L1690 **export** fn `validEvolveSources`
- L1702 **export** fn `defaultEvolveSources`
- L1730 **export** fn `evolutionBases`
- L1752 fn `matchesEvolvesFrom`
- L1761 **export** fn `canBeEvolutionSource`
- L1775 **export** fn `choosePayment`
- L1783 **export** fn `untappedPaySources`
- L1791 **export** fn `manaNumber`
- L1797 **export** fn `payMana`
- L1850 fn `assignCivs`
- L1868 **export** fn `altCost`
- L1879 fn `altCostBase`
- L1906 **export** fn `altPayment`
- L1913 fn `spellUnpayable`
- L1917 **export** fn `altPlaysOf`
- L1934 **export** fn `altUsable`
- L1950 **export** fn `canPlayAlt`
- L1958 **export** fn `fushigiCandidates`
- L1962 **export** fn `canPlay`
- L1966 fn `canPlayImpl`
- L1987 **export** fn `untappedManaCount`
- L1992 **export** fn `resolvingSpells`
- L1999 **export** fn `handCards`
- L2006 **export** fn `zoneList`
- L2010 **export** fn `isIdle`
- L2014 **export** fn `instancesIn`
- L2019 **export** fn `swapOf`
- L2028 **export** fn `attackSwapCandidates`
- L2060 **export** fn `sClassCards`

## switch の case（`ラベル:行`）

### evalCondition
not:1429 · and:1431 · or:1433 · compare:1435 · attackedThisTurn:1440 · linkedWith:1442 · extraTurnNow:1448 · selfIsEvolution:1450 · summonedThisTurn:1456 · castThisTurn:1458 · turnTally:1460 · chosenDistinctNames:1476 · didNot:1480 · leftBattleThisTurn:1482 · shieldLeftThisTurn:1484 · gravePutThisTurn:1486 · enteredFreeThisTurn:1488 · nthAttackThisTurn:1490 · enteredNamedThisTurn:1492 · firstAttackThisTurn:1494 · crossed:1496 · entry:1500 · godLinked:1509 · shieldForce:1511 · selfPower:1515 · paidWithRace:1520 · hadUnderCost:1522 · godLinkCount:1524 · selfMatches:1526 · attackingPlayer:1528 · shieldAddedThisTurn:1530 · discardedThisTurn:1532 · destroyedThisTurn:1534 · attackingCreature:1536 · abareAttack:1538 · firstOwnDestroyed:1542 · selfAttacking:1544 · civsInBattle:1546 · hostAlsoGear:1558 · otherEquipped:1562 · firstOfName:1564 · gearAttached:1566 · ownPowerLargest:1570 · underHas:1574 · leftTapped:1576 · manaMoreThanFoe:1578 · soulKinds:1580 · ownFirstTurn:1582 · battleWinsThisTurn:1584 · brokeShieldThisTurn:1586 · selfTapped:1588 · wonBattleThisTurn:1590 · selfEnteredThisTurn:1592 · attackedWithPower:1594 · subjectEnteredFree:1598 · enteredThisTurn:1600 · hasAura:1604 · olCrossed:1608 · underCount:1612 · opponentTurn:1614 · inExtraTurn:1616 · firstAttackOnMe:1618 · shieldsBrokenThisTurn:1620 · playedFreeThisTurn:1622 · enteredByRevolution:1626 · usedThisTurn:1628 · chosenMatches:1630 · selfEnteredByAlt:1634 · selfHyper:1636 · selfSealed:1638 · manaPutThisTurn:1640 · selfUntappedAtStart:1642 · firstTapThisTurn:1644

