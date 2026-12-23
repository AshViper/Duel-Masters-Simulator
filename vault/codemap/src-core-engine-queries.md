---
tags: [codemap, generated]
generated: 2026-12-23
---
# src/core/engine/queries.ts（2304行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

ゲーム状態を読むだけの関数群（状態を変更しない）。UI・AI・エンジンで共用する。

## トップレベル

- L35 **export** fn `sealForQueries`
- L39 fn `cached`
- L50 fn `civStatics`
- L61 **export** fn `def`
- L121 fn `ownHas`
- L130 fn `turnGrants`
- L140 fn `baseDef`
- L167 fn `creatureIfMet`
- L179 fn `asTamaseed`
- L187 fn `withGodLinks`
- L208 **export** fn `godLinkKinds`
- L215 **export** fn `psychicBackDef`
- L226 fn `asSoul`
- L234 fn `withSouls`
- L254 fn `withSurvivors`
- L270 **export** fn `forbiddenDef`
- L294 **export** fn `isIgnored`
- L304 **export** fn `battleCards`
- L310 **export** fn `battleAndFields`
- L315 **export** fn `castleShields`
- L322 **export** fn `isFortified`
- L326 **export** fn `isCastleDef`
- L331 **export** fn `canSummonFromZone`
- L341 **export** fn `canChargeCard`
- L349 **export** fn `graveManaLocked`
- L355 **export** fn `zoneSummonSource`
- L375 fn `shieldCopyDef`
- L383 fn `hyperDef`
- L400 **export** fn `hyperizeCandidates`
- L418 **export** fn `manaHasAllCivs`
- L431 fn `payCivs`
- L438 fn `hasRace`
- L442 **export** fn `matchFilter`
- L452 **export** fn `matchTwinSpellSide`
- L461 fn `matchFilterImpl`
- L654 **export** fn `canTapAbility`
- L664 **export** fn `tapAbilitySources`
- L672 **export** fn `gearsOn`
- L677 **export** fn `matchFace`
- L703 **export** interface `ActiveStatic`
- L710 **export** fn `activeStatics`
- L714 fn `activeStaticsImpl`
- L737 **export** fn `abilitiesIgnored`
- L747 fn `faceUpShieldsIgnored`
- L751 fn `turnIgnored`
- L765 fn `permanentIgnores`
- L776 **export** fn `spellEffectsIgnored`
- L783 fn `namedIgnored`
- L792 **export** fn `cardLabel`
- L809 **export** fn `shieldTriggerIgnored`
- L826 **export** fn `shieldTriggerLocked`
- L834 fn `ownerMatches`
- L838 fn `appliesToCreature`
- L848 fn `mergeKeywords`
- L867 **export** fn `keywords`
- L871 fn `keywordsImpl`
- L898 **export** fn `withoutAttackLocks`
- L904 **export** fn `ignoresAttackLocks`
- L908 **export** fn `power`
- L914 fn `staticPower`
- L924 fn `powerImpl`
- L950 **export** fn `foeCutCandidates`
- L954 **export** fn `breakerCount`
- L974 fn `justDiving`
- L981 **export** fn `isUntargetable`
- L997 **export** fn `cannotBeAttacked`
- L1003 **export** fn `oncePerTurnCostMods`
- L1024 **export** fn `effectiveCost`
- L1032 fn `effectiveCostImpl`
- L1132 fn `civFloor`
- L1137 **export** fn `evolveCount`
- L1142 fn `bestEvolveTotal`
- L1149 **export** fn `tapDiscount`
- L1155 **export** fn `usesHyperEnergy`
- L1167 **export** fn `sasageruCandidates`
- L1179 **export** fn `minimalSacrifice`
- L1194 **export** fn `playLimitReached`
- L1209 **export** fn `isAura`
- L1213 **export** fn `isCrossGear`
- L1218 **export** fn `isGrCard`
- L1223 **export** fn `canCross`
- L1233 **export** fn `openDeckTop`
- L1238 **export** fn `cannotLeaveNow`
- L1249 **export** fn `cuteness`
- L1255 **export** fn `cannotLose`
- L1265 **export** fn `handProtected`
- L1270 **export** fn `forcedAttackers`
- L1276 **export** const `sharesGraveSpellCiv`
- L1284 **export** fn `entryBlocked`
- L1304 **export** fn `useBlocked`
- L1324 **export** fn `freeCross`
- L1329 **export** fn `crossCost`
- L1342 **export** fn `crossPayment`
- L1352 **export** fn `playRestriction`
- L1401 **export** fn `isSummoningSick`
- L1410 **export** fn `canAttackWith`
- L1414 fn `canAttackWithImpl`
- L1437 **export** fn `attackTargets`
- L1446 fn `attackTargetsImpl`
- L1509 **export** fn `blockersFor`
- L1542 fn `wantsPermanent`
- L1546 **export** fn `targetCandidates`
- L1578 **export** fn `faceUpShieldCards`
- L1582 **export** fn `countQuantity`
- L1622 **export** fn `evalCondition`
- L1893 fn `simpleSpec`
- L1898 **export** fn `multiEvolveSpec`
- L1903 **export** fn `evolveSourceCandidates`
- L1921 fn `slotsMatch`
- L1927 **export** fn `validEvolveSources`
- L1939 **export** fn `defaultEvolveSources`
- L1967 **export** fn `evolutionBases`
- L1989 fn `matchesEvolvesFrom`
- L1998 **export** fn `canBeEvolutionSource`
- L2012 **export** fn `choosePayment`
- L2020 **export** fn `untappedPaySources`
- L2028 **export** fn `manaNumber`
- L2034 **export** fn `payMana`
- L2090 fn `assignCivs`
- L2108 **export** fn `altCost`
- L2119 fn `altCostBase`
- L2146 **export** fn `altPayment`
- L2153 fn `spellUnpayable`
- L2157 **export** fn `altPlaysOf`
- L2174 **export** fn `altUsable`
- L2190 **export** fn `canPlayAlt`
- L2198 **export** fn `fushigiCandidates`
- L2202 **export** fn `canPlay`
- L2206 fn `canPlayImpl`
- L2227 **export** fn `untappedManaCount`
- L2232 **export** fn `resolvingSpells`
- L2239 **export** fn `handCards`
- L2246 **export** fn `zoneList`
- L2250 **export** fn `isIdle`
- L2254 **export** fn `instancesIn`
- L2259 **export** fn `swapOf`
- L2268 **export** fn `attackSwapCandidates`
- L2300 **export** fn `sClassCards`

## switch の case（`ラベル:行`）

### evalCondition
not:1624 · and:1626 · or:1628 · compare:1630 · enteredRaceThisTurn:1637 · attackedThisTurn:1639 · linkedWith:1641 · extraTurnNow:1647 · selfIsEvolution:1649 · summonedThisTurn:1655 · otherBrokeThisTurn:1657 · castThisTurn:1659 · turnTally:1661 · chosenDistinctNames:1679 · didNot:1683 · leftBattleThisTurn:1685 · shieldLeftThisTurn:1687 · gravePutThisTurn:1689 · enteredFreeThisTurn:1691 · nthAttackThisTurn:1693 · enteredNamedThisTurn:1695 · firstAttackThisTurn:1697 · crossed:1699 · entry:1703 · godLinked:1712 · shieldForce:1714 · selfPower:1718 · paidWithRace:1723 · hadUnderCost:1725 · godLinkCount:1727 · selfMatches:1729 · attackingPlayer:1731 · shieldAddedThisTurn:1733 · discardedThisTurn:1735 · destroyedThisTurn:1737 · attackingCreature:1739 · abareAttack:1741 · firstOwnDestroyed:1745 · selfAttacking:1747 · civsInBattle:1749 · hostAlsoGear:1761 · otherEquipped:1765 · firstOfName:1767 · gearAttached:1769 · ownPowerLargest:1773 · underHas:1777 · chosenLostBattle:1779 · leftTapped:1781 · manaMoreThanFoe:1783 · soulKinds:1785 · chosenTotalCost:1787 · otherAwokeThisTurn:1789 · goingSecond:1791 · enteredLastOwnTurn:1793 · leftByFoeEffect:1795 · ownFirstTurn:1797 · sameNameCount:1799 · battleWinsThisTurn:1803 · brokeThisAttack:1805 · brokeShieldThisTurn:1807 · selfTapped:1809 · wonBattleThisTurn:1812 · selfEnteredThisTurn:1814 · attackedWithPower:1816 · subjectEnteredFree:1820 · enteredThisTurn:1825 · hasAura:1829 · olCrossed:1833 · underCount:1837 · opponentTurn:1839 · inExtraTurn:1841 · selfUnattackedThisTurn:1843 · firstAttackOnMe:1845 · shieldsBrokenThisTurn:1847 · playedFreeThisTurn:1849 · enteredByRevolution:1853 · usedThisTurn:1855 · chosenMatches:1857 · selfEnteredByAlt:1862 · selfHyper:1865 · selfHasWeapon:1867 · selfFirstTap:1869 · selfAttackCount:1870 · selfSealed:1875 · manaPutThisTurn:1877 · selfUntappedAtStart:1879 · firstTapThisTurn:1881

