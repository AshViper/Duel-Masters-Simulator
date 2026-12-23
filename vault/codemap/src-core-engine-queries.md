---
tags: [codemap, generated]
generated: 2026-12-23
---
# src/core/engine/queries.ts（2038行）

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
- L557 **export** fn `canTapAbility`
- L564 **export** fn `gearsOn`
- L569 **export** fn `matchFace`
- L593 **export** interface `ActiveStatic`
- L600 **export** fn `activeStatics`
- L604 fn `activeStaticsImpl`
- L627 **export** fn `abilitiesIgnored`
- L637 fn `faceUpShieldsIgnored`
- L641 fn `turnIgnored`
- L655 fn `permanentIgnores`
- L666 **export** fn `spellEffectsIgnored`
- L673 fn `namedIgnored`
- L682 **export** fn `cardLabel`
- L699 **export** fn `shieldTriggerIgnored`
- L716 **export** fn `shieldTriggerLocked`
- L724 fn `ownerMatches`
- L728 fn `appliesToCreature`
- L738 fn `mergeKeywords`
- L753 **export** fn `keywords`
- L757 fn `keywordsImpl`
- L784 **export** fn `withoutAttackLocks`
- L790 **export** fn `ignoresAttackLocks`
- L794 **export** fn `power`
- L798 fn `powerImpl`
- L821 **export** fn `foeCutCandidates`
- L825 **export** fn `breakerCount`
- L845 fn `justDiving`
- L852 **export** fn `isUntargetable`
- L865 **export** fn `cannotBeAttacked`
- L871 **export** fn `oncePerTurnCostMods`
- L892 **export** fn `effectiveCost`
- L900 fn `effectiveCostImpl`
- L995 fn `civFloor`
- L1000 **export** fn `evolveCount`
- L1005 fn `bestEvolveTotal`
- L1012 **export** fn `usesHyperEnergy`
- L1024 **export** fn `sasageruCandidates`
- L1036 **export** fn `minimalSacrifice`
- L1051 **export** fn `playLimitReached`
- L1066 **export** fn `isAura`
- L1070 **export** fn `isCrossGear`
- L1075 **export** fn `isGrCard`
- L1080 **export** fn `canCross`
- L1090 **export** fn `cannotLeaveNow`
- L1100 **export** fn `cannotLose`
- L1110 **export** fn `handProtected`
- L1115 **export** fn `forcedAttackers`
- L1121 **export** fn `entryBlocked`
- L1139 **export** fn `useBlocked`
- L1158 **export** fn `freeCross`
- L1163 **export** fn `crossCost`
- L1175 **export** fn `crossPayment`
- L1185 **export** fn `playRestriction`
- L1223 **export** fn `isSummoningSick`
- L1232 **export** fn `canAttackWith`
- L1236 fn `canAttackWithImpl`
- L1255 **export** fn `attackTargets`
- L1263 fn `attackTargetsImpl`
- L1310 **export** fn `blockersFor`
- L1340 fn `wantsPermanent`
- L1344 **export** fn `targetCandidates`
- L1373 **export** fn `countQuantity`
- L1408 **export** fn `evalCondition`
- L1635 fn `simpleSpec`
- L1640 **export** fn `multiEvolveSpec`
- L1645 **export** fn `evolveSourceCandidates`
- L1663 fn `slotsMatch`
- L1669 **export** fn `validEvolveSources`
- L1681 **export** fn `defaultEvolveSources`
- L1709 **export** fn `evolutionBases`
- L1731 fn `matchesEvolvesFrom`
- L1740 **export** fn `canBeEvolutionSource`
- L1754 **export** fn `choosePayment`
- L1762 **export** fn `untappedPaySources`
- L1770 **export** fn `manaNumber`
- L1776 **export** fn `payMana`
- L1829 fn `assignCivs`
- L1847 **export** fn `altCost`
- L1858 fn `altCostBase`
- L1885 **export** fn `altPayment`
- L1892 fn `spellUnpayable`
- L1896 **export** fn `altPlaysOf`
- L1913 **export** fn `altUsable`
- L1929 **export** fn `canPlayAlt`
- L1937 **export** fn `fushigiCandidates`
- L1941 **export** fn `canPlay`
- L1945 fn `canPlayImpl`
- L1966 **export** fn `untappedManaCount`
- L1971 **export** fn `resolvingSpells`
- L1978 **export** fn `handCards`
- L1985 **export** fn `zoneList`
- L1989 **export** fn `isIdle`
- L1993 **export** fn `instancesIn`
- L1998 **export** fn `swapOf`
- L2007 **export** fn `attackSwapCandidates`
- L2034 **export** fn `sClassCards`

## switch の case（`ラベル:行`）

### evalCondition
not:1410 · and:1412 · or:1414 · compare:1416 · attackedThisTurn:1421 · linkedWith:1423 · extraTurnNow:1429 · selfIsEvolution:1431 · summonedThisTurn:1437 · castThisTurn:1439 · turnTally:1441 · chosenDistinctNames:1457 · didNot:1461 · leftBattleThisTurn:1463 · shieldLeftThisTurn:1465 · gravePutThisTurn:1467 · enteredFreeThisTurn:1469 · nthAttackThisTurn:1471 · enteredNamedThisTurn:1473 · firstAttackThisTurn:1475 · crossed:1477 · entry:1481 · godLinked:1490 · shieldForce:1492 · selfPower:1496 · paidWithRace:1501 · hadUnderCost:1503 · godLinkCount:1505 · selfMatches:1507 · attackingPlayer:1509 · shieldAddedThisTurn:1511 · discardedThisTurn:1513 · destroyedThisTurn:1515 · attackingCreature:1517 · abareAttack:1519 · firstOwnDestroyed:1523 · selfAttacking:1525 · civsInBattle:1527 · hostAlsoGear:1539 · otherEquipped:1543 · firstOfName:1545 · gearAttached:1547 · ownPowerLargest:1551 · underHas:1555 · leftTapped:1557 · manaMoreThanFoe:1559 · soulKinds:1561 · ownFirstTurn:1563 · battleWinsThisTurn:1565 · brokeShieldThisTurn:1567 · selfTapped:1569 · wonBattleThisTurn:1571 · selfEnteredThisTurn:1573 · attackedWithPower:1575 · subjectEnteredFree:1579 · enteredThisTurn:1581 · hasAura:1585 · olCrossed:1587 · underCount:1591 · opponentTurn:1593 · inExtraTurn:1595 · firstAttackOnMe:1597 · shieldsBrokenThisTurn:1599 · playedFreeThisTurn:1601 · enteredByRevolution:1605 · usedThisTurn:1607 · chosenMatches:1609 · selfEnteredByAlt:1613 · selfHyper:1615 · selfSealed:1617 · manaPutThisTurn:1619 · selfUntappedAtStart:1621 · firstTapThisTurn:1623

